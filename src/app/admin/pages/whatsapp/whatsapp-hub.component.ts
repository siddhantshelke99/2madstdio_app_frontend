import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  WhatsAppHubStatusResponse,
  WhatsAppTemplateRecord,
} from '../../services/admin-api.service';
import { WhatsAppCampaignsTabComponent } from './whatsapp-campaigns-tab.component';
import { WhatsAppInboxTabComponent } from './whatsapp-inbox-tab.component';
import { WhatsAppBotTabComponent } from './whatsapp-bot-tab.component';
import { WhatsAppTemplatesTabComponent } from './whatsapp-templates-tab.component';

type HubTab = 'overview' | 'campaigns' | 'inbox' | 'bot' | 'templates';

@Component({
  selector: 'app-whatsapp-hub',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    WhatsAppCampaignsTabComponent,
    WhatsAppInboxTabComponent,
    WhatsAppBotTabComponent,
    WhatsAppTemplatesTabComponent,
  ],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-page">
      <!-- TOP HEADER -->
      <div class="wa-header">
        <div>
          <span class="wa-kicker">Meta WhatsApp Cloud API</span>
          <h1 class="wa-title">WhatsApp Studio &amp; Automation Hub</h1>
          <p class="wa-subtitle">
            Bulk campaigns, 2-way customer inbox, AI auto-reply chatbot, and Meta message templates for 2Nomad Studio.
          </p>
        </div>

        <div class="wa-header-actions">
          @if (status(); as st) {
            <span
              class="wa-status-pill"
              [class.is-connected]="st.meta.connected"
              [class.is-warn]="!st.meta.connected">
              <span class="wa-dot" [class.is-warn]="!st.meta.connected"></span>
              <span>
                {{ st.meta.mockMode ? 'MOCK MODE' : (st.meta.phone?.['status'] || 'CHECKING') }}
                · {{ st.meta.phone?.['display_phone_number'] || '+91 73859 33321' }}
              </span>
            </span>
          }
          <button type="button" (click)="loadAll()" class="wa-btn-secondary">
            {{ isLoading() ? 'Syncing...' : 'Refresh Hub' }}
          </button>
        </div>
      </div>

      <!-- KPI STRIP -->
      @if (status(); as st) {
        <div class="wa-kpi-grid">
          <div class="wa-kpi-card">
            <div class="wa-kpi-label">Active Threads</div>
            <div class="wa-kpi-value">{{ st.stats.distinctThreads }}</div>
            <div class="wa-kpi-sub">{{ st.stats.inboundMessages }} inbound messages</div>
          </div>
          <div class="wa-kpi-card">
            <div class="wa-kpi-label">Bulk Campaigns</div>
            <div class="wa-kpi-value">{{ st.stats.totalCampaigns }}</div>
            <div class="wa-kpi-sub">{{ st.stats.sentCampaignDeliveries }} messages dispatched</div>
          </div>
          <div class="wa-kpi-card">
            <div class="wa-kpi-label">Delivered / Read</div>
            <div class="wa-kpi-value is-green">
              {{ st.stats.deliveredCampaignCount }}
              <span style="font-size: 14px; font-weight: 500; color: rgba(255,255,255,0.45);">
                / {{ st.stats.readCampaignCount }}
              </span>
            </div>
            <div class="wa-kpi-sub">Meta webhook delivery tracking</div>
          </div>
          <div class="wa-kpi-card">
            <div class="wa-kpi-label">AI Chatbot</div>
            <div class="wa-kpi-value is-blue">{{ st.stats.aiReplies }}</div>
            <div
              class="wa-kpi-sub"
              [style.color]="st.botConfig.isEnabled ? '#25d366' : '#fcd34d'">
              {{ st.botConfig.isEnabled ? 'Auto-Reply ON (' + st.botConfig.provider + ')' : 'Auto-Reply OFF' }}
            </div>
          </div>
        </div>
      }

      <!-- TABS NAVIGATION -->
      <div class="wa-tabs">
        @for (t of tabs; track t.id) {
          <button
            type="button"
            (click)="activeTab.set(t.id)"
            class="wa-tab-btn"
            [class.is-active]="activeTab() === t.id">
            {{ t.label }}
          </button>
        }
      </div>

      <!-- TAB CONTENT -->
      @switch (activeTab()) {
        @case ('overview') {
          <div class="wa-grid-12">
            <!-- Account & Meta Diagnostics -->
            <div class="wa-col-7 wa-panel">
              <div class="wa-panel-header">
                <div>
                  <h2 class="wa-panel-title">Meta Cloud API Diagnostics</h2>
                  <p class="wa-panel-sub">Live status fetched directly from Meta Graph API</p>
                </div>
                <span class="wa-badge wa-badge-muted">Graph {{ status()?.meta?.apiVersion || 'v21.0' }}</span>
              </div>

              @if (status(); as st) {
                <div class="wa-diag-grid">
                  <div class="wa-diag-box">
                    <div class="wa-diag-label">Business Number</div>
                    <div class="wa-diag-val">{{ st.meta.phone?.['display_phone_number'] || '+91 73859 33321' }}</div>
                    <div class="wa-diag-sub">Verified Name: {{ st.meta.phone?.['verified_name'] || '2Nomad Studio' }}</div>
                  </div>
                  <div class="wa-diag-box">
                    <div class="wa-diag-label">Messaging Tier &amp; Currency</div>
                    <div class="wa-diag-val">{{ st.meta.phone?.['messaging_limit_tier'] || 'TIER_250' }}</div>
                    <div class="wa-diag-sub">WABA: {{ st.meta.wabaId }} ({{ st.meta.waba?.['currency'] || 'INR' }})</div>
                  </div>
                  <div class="wa-diag-box">
                    <div class="wa-diag-label">Phone Number ID</div>
                    <div class="wa-diag-val wa-mono">{{ st.meta.phoneNumberId }}</div>
                    <div class="wa-diag-sub" style="color: #25d366;">
                      Code Status: {{ st.meta.phone?.['code_verification_status'] || 'VERIFIED' }}
                    </div>
                  </div>
                  <div class="wa-diag-box">
                    <div class="wa-diag-label">Webhook Endpoint</div>
                    <div class="wa-diag-val wa-mono" style="font-size: 12px;">
                      {{ st.meta.phone?.['webhook_configuration']?.['application'] || 'https://2nomadstudio.com/api/v1/webhooks/whatsapp' }}
                    </div>
                    <div class="wa-diag-sub">
                      Business Verification: {{ st.meta.waba?.['business_verification_status'] || 'pending' }}
                    </div>
                  </div>
                </div>

                <div class="wa-alert wa-alert-warn">
                  <strong>Why a "Text (24h Window)" test may not arrive on WhatsApp:</strong>
                  Meta only delivers freeform text messages if that phone number messaged
                  <strong>+91 73859 33321</strong> within the last 24 hours (otherwise Meta accepts the API call and drops delivery asynchronously with error <code>#131047</code>).
                  To initiate a brand-new message to any customer, use an <strong>APPROVED Meta Template</strong>.
                </div>

                <div class="wa-checklist-box">
                  <div class="wa-panel-title" style="font-size: 13.5px;">Quick Launch Checklist</div>
                  <ul class="wa-checklist-list">
                    <li>
                      <strong>Templates ({{ approvedTemplateCount() }} approved / {{ templates().length }} total):</strong>
                      Manage or submit templates in
                      <button type="button" (click)="activeTab.set('templates')" style="background:none;border:0;color:#25d366;text-decoration:underline;cursor:pointer;font-weight:700;">Meta Templates</button>.
                    </li>
                    <li>
                      <strong>Bulk Messages &amp; Campaigns:</strong> Target Students, Inquiries, or CSV lists in
                      <button type="button" (click)="activeTab.set('campaigns')" style="background:none;border:0;color:#25d366;text-decoration:underline;cursor:pointer;font-weight:700;">Bulk Campaigns</button>.
                    </li>
                    <li>
                      <strong>24/7 AI Chatbot:</strong> Configure Gemini/OpenAI or instant FAQ rules in
                      <button type="button" (click)="activeTab.set('bot')" style="background:none;border:0;color:#25d366;text-decoration:underline;cursor:pointer;font-weight:700;">AI Chatbot</button>.
                    </li>
                  </ul>
                </div>
              }
            </div>

            <!-- Quick Test Message -->
            <div class="wa-col-5 wa-panel">
              <div class="wa-panel-header">
                <div>
                  <h2 class="wa-panel-title">Quick Test WhatsApp Send</h2>
                  <p class="wa-panel-sub">Verify Meta Cloud API delivery directly from Admin Portal.</p>
                </div>
              </div>

              @if (testFeedback()) {
                <div class="wa-alert" [class.wa-alert-success]="!testError()" [class.wa-alert-error]="testError()">
                  {{ testFeedback() }}
                </div>
              }

              <div class="wa-field">
                <label class="wa-label">Recipient Mobile Number</label>
                <input
                  type="text"
                  [(ngModel)]="testPhone"
                  placeholder="e.g. +91 93598 91317"
                  class="wa-input wa-mono" />
              </div>

              <div class="wa-choice-grid-2">
                <button
                  type="button"
                  (click)="testMode = 'template'"
                  class="wa-choice-btn is-center"
                  [class.is-green]="testMode === 'template'">
                  Meta Template
                  <span class="wa-choice-hint">Starts new chats</span>
                </button>
                <button
                  type="button"
                  (click)="testMode = 'text'"
                  class="wa-choice-btn is-center"
                  [class.is-orange]="testMode === 'text'">
                  Text (24h Window)
                  <span class="wa-choice-hint">Replies only</span>
                </button>
              </div>

              @if (testMode === 'template') {
                <div class="wa-field">
                  <label class="wa-label">Select Meta Template</label>
                  <select
                    [(ngModel)]="testTemplateName"
                    (ngModelChange)="onTestTemplateChange()"
                    class="wa-select">
                    <option value="">-- Select Meta template --</option>
                    @for (tpl of templates(); track tpl.id) {
                      <option [value]="tpl.name">{{ tpl.name }} ({{ tpl.status }} · {{ tpl.language }})</option>
                    }
                  </select>
                </div>

                @if (selectedTestTemplate(); as tpl) {
                  @if (tpl.status !== 'APPROVED') {
                    <div class="wa-alert wa-alert-warn">
                      Template <strong>{{ tpl.name }}</strong> is currently <strong>{{ tpl.status }}</strong> on Meta. Sending will fail until Meta marks it <strong>APPROVED</strong> (click Refresh Hub in a minute to check).
                    </div>
                  }
                } @else if (templates().length === 0) {
                  <div class="wa-alert wa-alert-warn">
                    No templates on WABA yet — create one in the Meta Templates tab.
                  </div>
                }

                @if (testTemplateParams.length > 0) {
                  <div class="wa-subbox">
                    <label class="wa-label">Template Variables</label>
                    <div class="wa-stack-sm">
                      @for (p of testTemplateParams; track $index) {
                        <div class="wa-flex-row">
                          <span class="wa-mono" style="font-size: 11px; color: rgba(255,255,255,0.45); width: 42px;">{{ '{{' + ($index + 1) + '}}' }}</span>
                          <input
                            type="text"
                            [(ngModel)]="testTemplateParams[$index]"
                            class="wa-input" />
                        </div>
                      }
                    </div>
                  </div>
                }
              } @else {
                <div class="wa-alert wa-alert-warn">
                  To test <strong>Text (24h Window)</strong>, first send a WhatsApp message like "Hi" from <strong>{{ testPhone || 'your phone' }}</strong> to <strong>+91 73859 33321</strong> so Meta opens the 24h window.
                </div>
                <div class="wa-field">
                  <label class="wa-label">Message</label>
                  <textarea rows="4" [(ngModel)]="testMessage" class="wa-textarea"></textarea>
                </div>
              }

              <button
                type="button"
                [disabled]="isSendingTest()"
                (click)="sendQuickTest()"
                class="wa-btn-primary wa-btn-full">
                {{ isSendingTest() ? 'Sending...' : 'Send Test WhatsApp Message' }}
              </button>
            </div>
          </div>
        }

        @case ('campaigns') {
          <app-whatsapp-campaigns-tab [templates]="templates()"></app-whatsapp-campaigns-tab>
        }

        @case ('inbox') {
          <app-whatsapp-inbox-tab [templates]="templates()"></app-whatsapp-inbox-tab>
        }

        @case ('bot') {
          <app-whatsapp-bot-tab></app-whatsapp-bot-tab>
        }

        @case ('templates') {
          <app-whatsapp-templates-tab
            [templates]="templates()"
            (syncRequested)="loadTemplates()">
          </app-whatsapp-templates-tab>
        }
      }
    </div>
  `,
})
export class WhatsAppHubComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  tabs: Array<{ id: HubTab; label: string }> = [
    { id: 'overview', label: 'Overview & Quick Send' },
    { id: 'campaigns', label: 'Bulk Messages & Campaigns' },
    { id: 'inbox', label: 'Live 2-Way Inbox' },
    { id: 'bot', label: 'AI Chatbot & FAQ' },
    { id: 'templates', label: 'Meta Templates' },
  ];

  activeTab = signal<HubTab>('overview');
  isLoading = signal(false);
  status = signal<WhatsAppHubStatusResponse | null>(null);
  templates = signal<WhatsAppTemplateRecord[]>([]);

  approvedTemplateCount = computed(
    () => this.templates().filter((t) => t.status === 'APPROVED').length
  );

  selectedTestTemplate = computed(
    () => this.templates().find((t) => t.name === this.testTemplateName) || null
  );

  testPhone = '';
  testMode: 'text' | 'template' = 'template';
  testMessage =
    'Hello from 2NOMADS Transportation Design Studio & Academy! WhatsApp Cloud API is live.';
  testTemplateName = '';
  testTemplateLanguage = 'en';
  testTemplateParams: string[] = [];
  isSendingTest = signal(false);
  testFeedback = signal('');
  testError = signal(false);

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.isLoading.set(true);
    this.adminApi.getWhatsAppStatus().subscribe({
      next: (res) => {
        if (res.data) this.status.set(res.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.adminApi.getWhatsAppTemplates().subscribe({
      next: (res) => {
        const list = res.data || [];
        this.templates.set(list);
        if (!this.testTemplateName && list.length > 0) {
          const preferred = list.find((t) => t.status === 'APPROVED') || list[0];
          this.testTemplateName = preferred.name;
          this.onTestTemplateChange();
        }
      },
    });
  }

  onTestTemplateChange(): void {
    const tpl = this.templates().find((t) => t.name === this.testTemplateName);
    if (!tpl) {
      this.testTemplateParams = [];
      return;
    }
    this.testTemplateLanguage = tpl.language || 'en';
    const bodyText = tpl.components?.find((c) => c.type === 'BODY')?.text || '';
    const matches = bodyText.match(/\{\{\d+\}\}/g) || [];
    const maxIdx = matches.reduce((max, token) => {
      const num = parseInt(token.replace(/\D/g, ''), 10);
      return Number.isFinite(num) ? Math.max(max, num) : max;
    }, 0);
    const defaults = ['Designer', 'Transportation Design', 'Pune Studio'];
    this.testTemplateParams = Array.from({ length: maxIdx }, (_, i) => defaults[i] || `Value ${i + 1}`);
  }

  sendQuickTest(): void {
    this.testFeedback.set('');
    if (!this.testPhone.trim()) {
      this.testError.set(true);
      this.testFeedback.set('Please enter a destination phone number.');
      return;
    }
    if (this.testMode === 'template' && !this.testTemplateName) {
      this.testError.set(true);
      this.testFeedback.set('Please select a Meta template.');
      return;
    }

    this.isSendingTest.set(true);
    this.adminApi
      .sendQuickWhatsAppTest({
        phoneNumber: this.testPhone.trim(),
        mode: this.testMode,
        message: this.testMode === 'text' ? this.testMessage : undefined,
        templateName: this.testMode === 'template' ? this.testTemplateName : undefined,
        languageCode: this.testTemplateLanguage,
        templateParams: this.testMode === 'template' ? this.testTemplateParams : undefined,
      })
      .subscribe({
        next: (res) => {
          this.isSendingTest.set(false);
          this.testError.set(!res.success);
          const wamid = res.data?.waMessageId ? ` (WAMID: ${res.data.waMessageId})` : '';
          if (res.success) {
            this.testFeedback.set(
              this.testMode === 'text'
                ? `Accepted by Meta${wamid}. Delivery requires the recipient to have messaged +91 73859 33321 within the last 24h.`
                : `Template accepted by Meta${wamid}.`
            );
          } else {
            this.testFeedback.set(res.message || 'Failed to send test message.');
          }
          this.loadAll();
        },
        error: (err) => {
          this.isSendingTest.set(false);
          this.testError.set(true);
          this.testFeedback.set(err?.error?.message || 'Failed to send test message.');
        },
      });
  }
}
