import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  WaQuickReplyRule,
  WhatsAppBotConfigRecord,
} from '../../services/admin-api.service';

interface SimMessage {
  direction: 'inbound' | 'outbound';
  body: string;
  source?: string;
}

@Component({
  selector: 'app-whatsapp-bot-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-grid-12">
      <!-- LEFT: AI CHATBOT CONFIG -->
      <div class="wa-col-7 wa-panel">
        <div class="wa-panel-header">
          <div>
            <h2 class="wa-panel-title">AI WhatsApp Chatbot &amp; Automation</h2>
            <p class="wa-panel-sub">
              Automatically replies to incoming customer WhatsApp messages via Gemini, OpenAI, or Smart FAQ Rules.
            </p>
          </div>
          <label class="wa-subbox wa-flex-row" style="margin: 0; padding: 8px 14px; cursor: pointer;">
            <input type="checkbox" [(ngModel)]="isEnabled" style="accent-color: #25d366; width: 15px; height: 15px;" />
            <span style="font-size: 12px; font-weight: 700;" [style.color]="isEnabled ? '#25d366' : 'rgba(255,255,255,0.6)'">
              {{ isEnabled ? 'Auto-Reply Enabled' : 'Auto-Reply Off' }}
            </span>
          </label>
        </div>

        @if (saveMessage()) {
          <div class="wa-alert" [class.wa-alert-success]="!saveError()" [class.wa-alert-error]="saveError()">
            {{ saveMessage() }}
          </div>
        }

        <div class="wa-alert wa-alert-warn">
          <strong>Important for live WhatsApp replies ("Hi"):</strong>
          Meta does <strong>not</strong> send incoming customer messages to webhooks while App <code>2Nomadstudio</code> is <strong>Unpublished</strong>, and webhooks point to <code>https://2nomadstudio.com/api/v1/webhooks/whatsapp</code> (not <code>localhost:5050</code>). Use the simulator on the right to verify bot replies locally, then publish the Meta App and deploy this backend to go live 24/7.
        </div>

        <div class="wa-field-row-3">
          <div>
            <label class="wa-label">AI Provider</label>
            <select [(ngModel)]="provider" (ngModelChange)="onProviderChange()" class="wa-select">
              <option value="gemini">Google Gemini (Recommended)</option>
              <option value="openai">OpenAI ChatGPT</option>
              <option value="rule_based">Rule-Based FAQ Only (No Key)</option>
            </select>
          </div>
          <div>
            <label class="wa-label">Model Name</label>
            <input
              type="text"
              [(ngModel)]="modelName"
              [disabled]="provider === 'rule_based'"
              placeholder="gemini-2.5-flash"
              class="wa-input wa-mono" />
          </div>
          <div>
            <label class="wa-label">API Key {{ hasApiKey() ? '(' + apiKeyMasked() + ')' : '(Not set)' }}</label>
            <input
              type="password"
              [(ngModel)]="newApiKey"
              [disabled]="provider === 'rule_based'"
              placeholder="Paste new key to update..."
              class="wa-input wa-mono" />
          </div>
        </div>

        <div class="wa-field">
          <div class="wa-flex-between" style="margin-bottom: 6px;">
            <label class="wa-label" style="margin: 0;">System Prompt &amp; Studio Knowledge</label>
            <label class="wa-flex-row" style="font-size: 11.5px; color: rgba(255,255,255,0.75); cursor: pointer;">
              <input type="checkbox" [(ngModel)]="includeCourseCatalog" style="accent-color: #25d366;" />
              <span>Auto-inject live DB Courses &amp; Fees</span>
            </label>
          </div>
          <textarea rows="6" [(ngModel)]="systemPrompt" class="wa-textarea"></textarea>
        </div>

        <div class="wa-field-row">
          <div>
            <label class="wa-label">Human Handoff Keywords (comma-separated)</label>
            <input
              type="text"
              [(ngModel)]="handoffKeywordsText"
              placeholder="human, agent, call me, talk to mentor"
              class="wa-input" />
          </div>
          <div>
            <label class="wa-label">Context Memory Turns</label>
            <input type="number" min="1" max="30" [(ngModel)]="maxContextMessages" class="wa-input" />
          </div>
        </div>

        <div class="wa-field">
          <label class="wa-label">Fallback Message</label>
          <textarea rows="2" [(ngModel)]="fallbackMessage" class="wa-textarea"></textarea>
        </div>

        <div style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 16px; margin-bottom: 16px;">
          <div class="wa-flex-between" style="margin-bottom: 10px;">
            <div>
              <div class="wa-label" style="margin: 0; color: rgba(255,255,255,0.8);">Instant Keyword FAQ Rules</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.45); margin-top: 2px;">
                Used when provider is Rule-Based or if external AI is unavailable.
              </div>
            </div>
            <button type="button" (click)="addQuickRule()" class="wa-btn-secondary" style="color: #25d366;">+ Add Rule</button>
          </div>

          <div class="wa-scroll-list">
            @for (rule of quickReplies; track $index) {
              <div class="wa-subbox wa-stack-sm" style="margin: 0;">
                <div class="wa-flex-row">
                  <input type="text" [(ngModel)]="rule.label" placeholder="Rule label (e.g. Course Fees)" class="wa-input" />
                  <button type="button" (click)="removeQuickRule($index)" class="wa-btn-danger">Remove</button>
                </div>
                <input
                  type="text"
                  [ngModel]="rule.keywords.join(', ')"
                  (ngModelChange)="updateRuleKeywords($index, $event)"
                  placeholder="Keywords: course, fees, syllabus"
                  class="wa-input wa-mono" />
                <textarea rows="2" [(ngModel)]="rule.reply" placeholder="Auto-reply message..." class="wa-textarea"></textarea>
              </div>
            }
          </div>
        </div>

        <div class="wa-flex-end" style="padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.08);">
          @if (hasApiKey()) {
            <button type="button" (click)="clearStoredApiKey()" class="wa-btn-danger">Clear Stored API Key</button>
          }
          <button type="button" [disabled]="isSaving()" (click)="saveConfig()" class="wa-btn-primary">
            {{ isSaving() ? 'Saving...' : 'Save AI Chatbot Settings' }}
          </button>
        </div>
      </div>

      <!-- RIGHT: LIVE AI SIMULATOR PLAYGROUND -->
      <div class="wa-col-5 wa-inbox-pane" style="height: 700px;">
        <div class="wa-inbox-top wa-flex-between">
          <div>
            <h3 class="wa-panel-title" style="font-size: 14.5px;">AI Bot Live Simulator</h3>
            <p class="wa-panel-sub">Test replies using your current prompt &amp; live Course catalog.</p>
          </div>
          <button type="button" (click)="simMessages.set([])" class="wa-btn-secondary">Clear Chat</button>
        </div>

        <div style="padding: 10px 14px; border-bottom: 1px solid rgba(255,255,255,0.06); background: #0e1017;">
          <div class="wa-chip-row" style="margin: 0;">
            @for (sample of samplePrompts; track sample) {
              <button type="button" (click)="sendSimulatedMessage(sample)" class="wa-chip-btn">{{ sample }}</button>
            }
          </div>
        </div>

        <div class="wa-chat-scroll">
          @for (msg of simMessages(); track $index) {
            <div
              style="display: flex; flex-direction: column;"
              [style.align-items]="msg.direction === 'inbound' ? 'flex-end' : 'flex-start'">
              <div [class.wa-bubble-out]="msg.direction === 'inbound'" [class.wa-bubble-in]="msg.direction === 'outbound'">
                @if (msg.source) {
                  <div class="wa-mono" style="font-size: 9.5px; color: #38bdf8; text-transform: uppercase; margin-bottom: 4px;">
                    Source: {{ msg.source }}
                  </div>
                }
                {{ msg.body }}
              </div>
            </div>
          } @empty {
            <div style="margin: auto; text-align: center; font-size: 12px; color: rgba(255,255,255,0.45); padding: 24px;">
              Click a sample prompt above or type a customer message below to test your AI Chatbot immediately.
            </div>
          }
        </div>

        <div class="wa-composer wa-flex-row">
          <input
            type="text"
            [(ngModel)]="simInput"
            (keyup.enter)="sendSimulatedMessage()"
            placeholder="Simulate incoming WhatsApp message..."
            class="wa-input" />
          <button
            type="button"
            [disabled]="isTesting() || !simInput.trim()"
            (click)="sendSimulatedMessage()"
            class="wa-btn-orange">
            {{ isTesting() ? '...' : 'Test' }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class WhatsAppBotTabComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  isEnabled = false;
  provider: 'gemini' | 'openai' | 'rule_based' = 'rule_based';
  modelName = 'gemini-2.5-flash';
  newApiKey = '';
  hasApiKey = signal(false);
  apiKeyMasked = signal<string | null>(null);
  systemPrompt = '';
  includeCourseCatalog = true;
  fallbackMessage = '';
  maxContextMessages = 8;
  handoffKeywordsText = 'human, agent, call me, talk to mentor';
  quickReplies: WaQuickReplyRule[] = [];

  isSaving = signal(false);
  saveMessage = signal('');
  saveError = signal(false);

  simInput = '';
  isTesting = signal(false);
  simMessages = signal<SimMessage[]>([]);
  samplePrompts = [
    'Hi',
    'What courses and fees do you offer?',
    'Where is 2NOMADS Studio located?',
    'Need clay modeling quote for an EV scooter',
    'I want to talk to a human mentor',
  ];

  ngOnInit(): void {
    this.loadConfig();
  }

  loadConfig(): void {
    this.adminApi.getWhatsAppBotConfig().subscribe({
      next: (res) => {
        const cfg = res.data;
        if (!cfg) return;
        this.applyConfig(cfg);
      },
    });
  }

  private applyConfig(cfg: WhatsAppBotConfigRecord): void {
    this.isEnabled = cfg.isEnabled;
    this.provider = cfg.provider;
    this.modelName = cfg.modelName;
    this.hasApiKey.set(cfg.hasApiKey);
    this.apiKeyMasked.set(cfg.apiKeyMasked);
    this.systemPrompt = cfg.systemPrompt;
    this.includeCourseCatalog = cfg.includeCourseCatalog;
    this.fallbackMessage = cfg.fallbackMessage;
    this.maxContextMessages = cfg.maxContextMessages;
    this.handoffKeywordsText = (cfg.handoffKeywords || []).join(', ');
    this.quickReplies = (cfg.quickReplies || []).map((r) => ({
      label: r.label,
      keywords: [...(r.keywords || [])],
      reply: r.reply,
    }));
  }

  onProviderChange(): void {
    if (this.provider === 'gemini' && (!this.modelName || this.modelName.startsWith('gpt-'))) {
      this.modelName = 'gemini-2.5-flash';
    } else if (this.provider === 'openai' && (!this.modelName || this.modelName.startsWith('gemini'))) {
      this.modelName = 'gpt-4o-mini';
    }
  }

  addQuickRule(): void {
    this.quickReplies = [
      ...this.quickReplies,
      { label: 'New FAQ Rule', keywords: ['keyword'], reply: '' },
    ];
  }

  removeQuickRule(idx: number): void {
    this.quickReplies = this.quickReplies.filter((_, i) => i !== idx);
  }

  updateRuleKeywords(idx: number, raw: string): void {
    this.quickReplies[idx].keywords = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  private buildPayload(clearKey = false) {
    return {
      isEnabled: this.isEnabled,
      provider: this.provider,
      apiKey: this.newApiKey.trim() || undefined,
      clearApiKey: clearKey || undefined,
      modelName: this.modelName.trim() || 'gemini-2.5-flash',
      systemPrompt: this.systemPrompt,
      includeCourseCatalog: this.includeCourseCatalog,
      fallbackMessage: this.fallbackMessage,
      maxContextMessages: Number(this.maxContextMessages) || 8,
      handoffKeywords: this.handoffKeywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      quickReplies: this.quickReplies.filter((r) => r.keywords.length > 0 && r.reply.trim().length > 0),
    };
  }

  saveConfig(): void {
    this.saveMessage.set('');
    this.isSaving.set(true);
    this.adminApi.updateWhatsAppBotConfig(this.buildPayload(false)).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.saveError.set(false);
        this.saveMessage.set(res.message || 'AI Chatbot settings saved.');
        this.newApiKey = '';
        if (res.data) this.applyConfig(res.data);
      },
      error: (err) => {
        this.isSaving.set(false);
        this.saveError.set(true);
        this.saveMessage.set(err?.error?.message || 'Failed to save bot configuration.');
      },
    });
  }

  clearStoredApiKey(): void {
    this.isSaving.set(true);
    this.adminApi.updateWhatsAppBotConfig(this.buildPayload(true)).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.newApiKey = '';
        if (res.data) this.applyConfig(res.data);
      },
      error: () => {
        this.isSaving.set(false);
      },
    });
  }

  sendSimulatedMessage(preset?: string): void {
    const text = (preset ?? this.simInput).trim();
    if (!text) return;
    if (!preset) this.simInput = '';

    const priorHistory = this.simMessages().map((m) => ({
      direction: m.direction,
      body: m.body,
    }));

    this.simMessages.update((list) => [...list, { direction: 'inbound', body: text }]);
    this.isTesting.set(true);

    this.adminApi
      .testWhatsAppBotReply({
        message: text,
        history: priorHistory,
        configOverride: this.buildPayload(false),
      })
      .subscribe({
        next: (res) => {
          this.isTesting.set(false);
          const reply = res.data?.reply || 'No response';
          const source = res.data?.error
            ? `${res.data.source} (AI error: ${res.data.error})`
            : res.data?.source;
          this.simMessages.update((list) => [
            ...list,
            { direction: 'outbound', body: reply, source },
          ]);
        },
        error: (err) => {
          this.isTesting.set(false);
          this.simMessages.update((list) => [
            ...list,
            {
              direction: 'outbound',
              body: err?.error?.message || 'Simulation failed.',
              source: 'error',
            },
          ]);
        },
      });
  }
}
