import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  WaQuickReplyRule,
  WhatsAppAutomationRuleRecord,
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
      <!-- LEFT: AUTOMATION SETTINGS -->
      <div class="wa-col-7 wa-panel">
        <div class="wa-panel-header">
          <div>
            <h2 class="wa-panel-title">WhatsApp Auto-Reply &amp; Knowledge Base</h2>
            <p class="wa-panel-sub">
              Respond automatically to incoming WhatsApp messages using your studio knowledge and instant FAQs.
            </p>
          </div>
        </div>

        @if (saveMessage()) {
          <div class="wa-alert" [class.wa-alert-success]="!saveError()" [class.wa-alert-error]="saveError()">
            {{ saveMessage() }}
          </div>
        }

        <!-- EVENT-DRIVEN AUTOMATIONS (MESSAGES THAT SEND THEMSELVES) -->
        <div style="margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--adm-border);">
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--adm-text-muted); margin-bottom: 6px;">
            Messages That Send Themselves
          </div>
          <div class="wa-stack-sm">
            @for (rule of automationRules(); track rule.eventKey) {
              <div
                class="wa-switch-card"
                [class.is-on]="rule.isEnabled"
                (click)="toggleAutomationRule(rule)">
                <div>
                  <div style="font-size: 13px; font-weight: 700; color: var(--adm-text-strong);">
                    {{ rule.title }}
                    @if (rule.triggerCount > 0) {
                      <span class="wa-badge" style="margin-left: 6px; font-size: 10px; padding: 1px 6px;">
                        {{ rule.triggerCount }} sent
                      </span>
                    }
                  </div>
                  <div style="font-size: 11.5px; color: var(--adm-text-muted); margin-top: 2px;">
                    {{ rule.description }}
                  </div>
                </div>
                <div class="wa-flex-row" style="gap: 10px;">
                  <span style="font-size: 11.5px; font-weight: 600;" [style.color]="rule.isEnabled ? 'var(--adm-green-text)' : 'var(--adm-text-muted)'">
                    {{ rule.isEnabled ? 'Active' : 'Off' }}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    [attr.aria-checked]="rule.isEnabled"
                    class="wa-switch"
                    [class.is-on]="rule.isEnabled"
                    (click)="$event.stopPropagation(); toggleAutomationRule(rule)">
                    <span class="wa-switch-thumb"></span>
                  </button>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- MASTER TOGGLE -->
        <div
          class="wa-switch-card"
          [class.is-on]="isEnabled"
          style="margin-bottom: 16px;"
          (click)="isEnabled = !isEnabled">
          <div>
            <div style="font-size: 13.5px; font-weight: 700; color: var(--adm-text-strong);">
              24/7 Automated Replies
            </div>
            <div style="font-size: 12px; color: var(--adm-text-muted); margin-top: 2px;">
              {{ isEnabled ? 'Active — replies automatically when customers message you' : 'Paused — incoming chats wait for manual reply' }}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            [attr.aria-checked]="isEnabled"
            class="wa-switch"
            [class.is-on]="isEnabled"
            (click)="$event.stopPropagation(); isEnabled = !isEnabled">
            <span class="wa-switch-thumb"></span>
          </button>
        </div>

        <!-- RESPONSE MODE -->
        <div class="wa-field">
          <label class="wa-label">Response Mode</label>
          <div class="wa-choice-grid-2">
            <button
              type="button"
              (click)="replyStrategy = 'ai'"
              class="wa-choice-btn is-center"
              [class.is-green]="replyStrategy === 'ai'">
              AI Assistant + FAQ
              <span class="wa-choice-hint">Conversational AI with FAQ backup</span>
            </button>
            <button
              type="button"
              (click)="replyStrategy = 'rules'"
              class="wa-choice-btn is-center"
              [class.is-orange]="replyStrategy === 'rules'">
              FAQ Rules Only
              <span class="wa-choice-hint">Instant keyword matching</span>
            </button>
          </div>
        </div>

        <!-- KNOWLEDGE BASE -->
        <div class="wa-field">
          <label class="wa-label">Studio Knowledge &amp; Brand Voice</label>
          <textarea
            rows="6"
            [(ngModel)]="systemPrompt"
            placeholder="Describe your studio, courses, timings, address, and tone..."
            class="wa-textarea"></textarea>
        </div>

        <div
          class="wa-switch-card"
          [class.is-on]="includeCourseCatalog"
          style="margin-bottom: 16px;"
          (click)="includeCourseCatalog = !includeCourseCatalog">
          <div>
            <div style="font-size: 13px; font-weight: 700; color: var(--adm-text-strong);">
              Sync Live Academy Courses
            </div>
            <div style="font-size: 11.5px; color: var(--adm-text-muted); margin-top: 2px;">
              Automatically shares your latest published courses, durations, and modes in replies (pricing directs to contact us).
            </div>
          </div>
          <button
            type="button"
            role="switch"
            [attr.aria-checked]="includeCourseCatalog"
            class="wa-switch"
            [class.is-on]="includeCourseCatalog"
            (click)="$event.stopPropagation(); includeCourseCatalog = !includeCourseCatalog">
            <span class="wa-switch-thumb"></span>
          </button>
        </div>

        <!-- HANDOFF & FALLBACK -->
        <div class="wa-field-row">
          <div>
            <label class="wa-label">Human Handoff Trigger Words</label>
            <input
              type="text"
              [(ngModel)]="handoffKeywordsText"
              placeholder="human, agent, call me, mentor"
              class="wa-input" />
          </div>
          <div>
            <label class="wa-label">Default Fallback Reply</label>
            <input
              type="text"
              [(ngModel)]="fallbackMessage"
              placeholder="Thanks for reaching out! A studio advisor will reply shortly."
              class="wa-input" />
          </div>
        </div>

        <!-- INSTANT FAQ RULES -->
        <div style="border-top: 1px solid var(--adm-border); padding-top: 16px; margin-bottom: 16px;">
          <div class="wa-flex-between" style="margin-bottom: 12px;">
            <div>
              <div style="font-size: 13.5px; font-weight: 700; color: var(--adm-text-strong);">Instant FAQ Replies</div>
              <div style="font-size: 11.5px; color: var(--adm-text-muted); margin-top: 2px;">
                Fast pre-written answers triggered by customer keywords.
              </div>
            </div>
            <button type="button" (click)="addQuickRule()" class="wa-btn-secondary" style="color: var(--adm-green-text);">
              + Add FAQ
            </button>
          </div>

          <div class="wa-scroll-list" style="max-height: 300px;">
            @for (rule of quickReplies; track $index) {
              <div class="wa-subbox wa-stack-sm" style="margin: 0;">
                <div class="wa-flex-row">
                  <input
                    type="text"
                    [(ngModel)]="rule.label"
                    placeholder="Topic name (e.g. Studio Location)"
                    class="wa-input" />
                  <button type="button" (click)="removeQuickRule($index)" class="wa-btn-danger">Remove</button>
                </div>
                <input
                  type="text"
                  [ngModel]="rule.keywords.join(', ')"
                  (ngModelChange)="updateRuleKeywords($index, $event)"
                  placeholder="Trigger keywords: location, address, pune"
                  class="wa-input" />
                <textarea
                  rows="2"
                  [(ngModel)]="rule.reply"
                  placeholder="Write automatic reply message..."
                  class="wa-textarea"></textarea>
              </div>
            } @empty {
              <div style="padding: 20px; text-align: center; font-size: 12px; color: var(--adm-text-muted);">
                No instant FAQ rules added yet. Click "+ Add FAQ" above to create one.
              </div>
            }
          </div>
        </div>

        <div class="wa-flex-end" style="padding-top: 14px; border-top: 1px solid var(--adm-border);">
          <button type="button" [disabled]="isSaving()" (click)="saveConfig()" class="wa-btn-primary">
            {{ isSaving() ? 'Saving...' : 'Save Automation Settings' }}
          </button>
        </div>
      </div>

      <!-- RIGHT: LIVE ASSISTANT PREVIEW CHAT -->
      <div class="wa-col-5 wa-inbox-pane" style="height: 700px;">
        <div class="wa-inbox-top wa-flex-between">
          <div>
            <h3 class="wa-panel-title" style="font-size: 14.5px;">Test Auto-Reply</h3>
            <p class="wa-panel-sub">Try sample customer questions against your live rules.</p>
          </div>
          <button type="button" (click)="simMessages.set([])" class="wa-btn-secondary">Clear</button>
        </div>

        <div style="padding: 10px 14px; border-bottom: 1px solid var(--adm-border-subtle); background: var(--adm-card-alt-bg);">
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
                  <div style="font-size: 10px; font-weight: 700; color: #7dd3fc; margin-bottom: 4px;">
                    {{ formatSourceLabel(msg.source) }}
                  </div>
                }
                {{ msg.body }}
              </div>
            </div>
          } @empty {
            <div style="margin: auto; text-align: center; font-size: 12.5px; color: rgba(255,255,255,0.45); padding: 24px; max-width: 300px; line-height: 1.55;">
              Tap a quick question above or type a message below to preview how your assistant replies.
            </div>
          }
        </div>

        <div class="wa-composer wa-flex-row">
          <input
            type="text"
            [(ngModel)]="simInput"
            (keyup.enter)="sendSimulatedMessage()"
            placeholder="Ask a question as a customer..."
            class="wa-input" />
          <button
            type="button"
            [disabled]="isTesting() || !simInput.trim()"
            (click)="sendSimulatedMessage()"
            class="wa-btn-primary">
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
  replyStrategy: 'ai' | 'rules' = 'rules';
  private activeAiProvider: 'gemini' | 'openai' = 'gemini';
  private storedModelName = 'gemini-2.5-flash';
  private storedMaxContext = 8;

  systemPrompt = '';
  includeCourseCatalog = true;
  fallbackMessage = '';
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
    'Courses & admissions?',
    'Studio address',
    'Clay modeling for EV',
    'Talk to a mentor',
  ];

  automationRules = signal<WhatsAppAutomationRuleRecord[]>([]);

  ngOnInit(): void {
    this.loadConfig();
    this.loadAutomations();
  }

  loadAutomations(): void {
    this.adminApi.listWhatsAppAutomations().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.automationRules.set(res.data);
        }
      },
    });
  }

  toggleAutomationRule(rule: WhatsAppAutomationRuleRecord): void {
    const nextEnabled = !rule.isEnabled;
    this.adminApi.updateWhatsAppAutomation(rule.eventKey, { isEnabled: nextEnabled }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.automationRules.update((list) =>
            list.map((r) => (r.eventKey === rule.eventKey ? res.data! : r))
          );
        }
      },
    });
  }

  loadConfig(): void {
    this.adminApi.getWhatsAppBotConfig().subscribe({
      next: (res) => {
        if (res.data) this.applyConfig(res.data);
      },
    });
  }

  private applyConfig(cfg: WhatsAppBotConfigRecord): void {
    this.isEnabled = cfg.isEnabled;
    this.replyStrategy = cfg.provider === 'rule_based' ? 'rules' : 'ai';
    if (cfg.provider === 'gemini' || cfg.provider === 'openai') {
      this.activeAiProvider = cfg.provider;
    }
    this.storedModelName = cfg.modelName || 'gemini-2.5-flash';
    this.storedMaxContext = cfg.maxContextMessages || 8;
    this.systemPrompt = cfg.systemPrompt;
    this.includeCourseCatalog = cfg.includeCourseCatalog;
    this.fallbackMessage = cfg.fallbackMessage;
    this.handoffKeywordsText = (cfg.handoffKeywords || []).join(', ');
    this.quickReplies = (cfg.quickReplies || []).map((r) => ({
      label: r.label,
      keywords: [...(r.keywords || [])],
      reply: r.reply,
    }));
  }

  addQuickRule(): void {
    this.quickReplies = [
      ...this.quickReplies,
      { label: 'New FAQ', keywords: ['keyword'], reply: '' },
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

  formatSourceLabel(src: string): string {
    if (src === 'gemini' || src === 'openai') return '✦ AI Assistant';
    if (src === 'rule_based') return 'Instant FAQ Match';
    if (src === 'handoff') return 'Human Mentor Transfer';
    if (src === 'fallback') return 'Default Reply';
    return 'Reply';
  }

  private buildPayload() {
    return {
      isEnabled: this.isEnabled,
      provider: this.replyStrategy === 'rules' ? ('rule_based' as const) : this.activeAiProvider,
      modelName: this.storedModelName,
      systemPrompt: this.systemPrompt,
      includeCourseCatalog: this.includeCourseCatalog,
      fallbackMessage: this.fallbackMessage,
      maxContextMessages: this.storedMaxContext,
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
    this.adminApi.updateWhatsAppBotConfig(this.buildPayload()).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.saveError.set(false);
        this.saveMessage.set(res.message || 'Automation settings saved.');
        if (res.data) this.applyConfig(res.data);
      },
      error: (err) => {
        this.isSaving.set(false);
        this.saveError.set(true);
        this.saveMessage.set(err?.error?.message || 'Could not save settings.');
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
        configOverride: this.buildPayload(),
      })
      .subscribe({
        next: (res) => {
          this.isTesting.set(false);
          const reply = res.data?.reply || 'No response';
          this.simMessages.update((list) => [
            ...list,
            { direction: 'outbound', body: reply, source: res.data?.source },
          ]);
        },
        error: (err) => {
          this.isTesting.set(false);
          this.simMessages.update((list) => [
            ...list,
            {
              direction: 'outbound',
              body: err?.error?.message || 'Test failed.',
              source: 'fallback',
            },
          ]);
        },
      });
  }
}
