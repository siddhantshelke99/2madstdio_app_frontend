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
import { WhatsAppContactsTabComponent } from './whatsapp-contacts-tab.component';
import { WhatsAppFormsTabComponent } from './whatsapp-forms-tab.component';
import { WhatsAppReportsTabComponent } from './whatsapp-reports-tab.component';
import {
  TemplateVariableSpec,
  formatTemplateOptionLabel,
  formatTemplateStatusLabel,
  formatTemplateTitle,
  formatWhatsAppErrorMessage,
  getDefaultTemplateHeaderImage,
  getTemplateBodyVariableSpecs,
  hasTemplateImageHeader,
  sortTemplatesForReply,
} from './whatsapp-format.utils';

type HubTab = 'overview' | 'inbox' | 'contacts' | 'campaigns' | 'bot' | 'templates' | 'forms' | 'reports';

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
    WhatsAppContactsTabComponent,
    WhatsAppFormsTabComponent,
    WhatsAppReportsTabComponent,
  ],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-page">
      <!-- TOP HEADER -->
      <div class="wa-header">
        <div class="wa-title-wrap">
          <div class="wa-brand-icon" aria-hidden="true">
            <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
            </svg>
          </div>
          <div>
            <span class="wa-kicker">Customer Messaging</span>
            <h1 class="wa-title">WhatsApp Studio</h1>
            <p class="wa-subtitle">
              Manage customer conversations, broadcast campaigns, message templates, and automated replies.
            </p>
          </div>
        </div>

        <div class="wa-header-actions">
          @if (status(); as st) {
            <span
              class="wa-status-pill"
              [class.is-connected]="st.meta.connected"
              [class.is-warn]="!st.meta.connected">
              <span class="wa-dot" [class.is-warn]="!st.meta.connected"></span>
              <span>
                {{ channelStatusLabel(st) }} · {{ st.meta.phone?.['display_phone_number'] || '+91 73859 33321' }}
              </span>
            </span>
          }
          <button type="button" (click)="loadAll()" class="wa-btn-secondary">
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            <span>{{ isLoading() ? 'Syncing...' : 'Refresh' }}</span>
          </button>
        </div>
      </div>

      <!-- KPI SUMMARY -->
      @if (status(); as st) {
        <div class="wa-kpi-grid">
          <div class="wa-kpi-card">
            <div class="wa-kpi-top">
              <span class="wa-kpi-label">Active Conversations</span>
              <span class="wa-kpi-icon is-green">
                <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
                </svg>
              </span>
            </div>
            <div class="wa-kpi-value">{{ st.stats.distinctThreads }}</div>
            <div class="wa-kpi-sub">{{ st.stats.inboundMessages }} customer replies received</div>
          </div>

          <div class="wa-kpi-card">
            <div class="wa-kpi-top">
              <span class="wa-kpi-label">Campaign Outreach</span>
              <span class="wa-kpi-icon is-orange">
                <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/>
                </svg>
              </span>
            </div>
            <div class="wa-kpi-value">{{ st.stats.sentCampaignDeliveries }}</div>
            <div class="wa-kpi-sub">Across {{ st.stats.totalCampaigns }} campaign(s)</div>
          </div>

          <div class="wa-kpi-card">
            <div class="wa-kpi-top">
              <span class="wa-kpi-label">Delivered &amp; Read</span>
              <span class="wa-kpi-icon is-green">
                <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </span>
            </div>
            <div class="wa-kpi-value is-green">
              {{ st.stats.deliveredCampaignCount }}
              <span style="font-size: 14px; font-weight: 500; color: var(--adm-text-subtle);">
                / {{ st.stats.readCampaignCount }} read
              </span>
            </div>
            <div class="wa-kpi-sub">Confirmed delivery receipts</div>
          </div>

          <div class="wa-kpi-card">
            <div class="wa-kpi-top">
              <span class="wa-kpi-label">Automated Replies</span>
              <span class="wa-kpi-icon is-blue">
                <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
              </span>
            </div>
            <div class="wa-kpi-value is-blue">{{ st.stats.aiReplies }}</div>
            <div
              class="wa-kpi-sub"
              [style.color]="st.botConfig.isEnabled ? 'var(--adm-green-text)' : 'var(--adm-amber-text)'">
              {{ st.botConfig.isEnabled ? 'Auto-Reply Active 24/7' : 'Auto-Reply Paused' }}
            </div>
          </div>
        </div>
      }

      <!-- SEGMENTED NAVIGATION -->
      <div class="wa-tabs">
        @for (t of tabs; track t.id) {
          <button
            type="button"
            (click)="activeTab.set(t.id)"
            class="wa-tab-btn"
            [class.is-active]="activeTab() === t.id">
            <span>{{ t.label }}</span>
            @if (t.id === 'inbox' && status()) {
              <span class="wa-tab-count">{{ status()!.stats.distinctThreads }}</span>
            } @else if (t.id === 'campaigns' && status()) {
              <span class="wa-tab-count">{{ status()!.stats.totalCampaigns }}</span>
            } @else if (t.id === 'templates' && templates().length > 0) {
              <span class="wa-tab-count">{{ approvedTemplateCount() }}</span>
            }
          </button>
        }
      </div>

      <!-- TAB CONTENT -->
      @switch (activeTab()) {
        @case ('overview') {
          <div class="wa-grid-12">
            <!-- LEFT: BUSINESS CHANNEL SUMMARY -->
            <div class="wa-col-7 wa-panel">
              <div class="wa-panel-header">
                <div>
                  <h2 class="wa-panel-title">Business Channel Overview</h2>
                  <p class="wa-panel-sub">Your official WhatsApp Business sender profile and daily reach limits</p>
                </div>
              </div>

              @if (status(); as st) {
                <div class="wa-profile-card">
                  <div class="wa-profile-left">
                    <div class="wa-avatar">2N</div>
                    <div>
                      <div style="font-size: 15px; font-weight: 800; color: var(--adm-text-strong);">
                        {{ st.meta.phone?.['verified_name'] || '2Nomad Studio' }}
                      </div>
                      <div style="font-size: 12.5px; color: var(--adm-text-muted); margin-top: 2px;">
                        {{ st.meta.phone?.['display_phone_number'] || '+91 73859 33321' }} · Official Business Account
                      </div>
                    </div>
                  </div>
                  <span
                    class="wa-badge"
                    [class.wa-badge-green]="st.meta.connected"
                    [class.wa-badge-amber]="!st.meta.connected">
                    {{ channelStatusLabel(st) }}
                  </span>
                </div>

                <div class="wa-diag-grid">
                  <div class="wa-diag-box">
                    <div class="wa-diag-label">Daily Reach Limit</div>
                    <div class="wa-diag-val">
                      {{ formatTierLabel(st.meta.phone?.['messaging_limit_tier']) }}
                    </div>
                    <div class="wa-diag-sub">Billing currency: {{ st.meta.waba?.['currency'] || 'INR' }}</div>
                  </div>

                  <div class="wa-diag-box">
                    <div class="wa-diag-label">Account Verification</div>
                    <div class="wa-diag-val">
                      {{ formatVerificationLabel(st.meta.waba?.['business_verification_status']) }}
                    </div>
                    <div class="wa-diag-sub">OTP &amp; number ownership verified</div>
                  </div>

                  <div class="wa-diag-box">
                    <div class="wa-diag-label">Quality Rating</div>
                    <div class="wa-diag-val" [style.color]="qualityColor(st.meta.phone?.['quality_rating'])">
                      {{ formatQualityLabel(st.meta.phone?.['quality_rating']) }}
                    </div>
                    <div class="wa-diag-sub">Based on recent customer feedback</div>
                  </div>

                  <div class="wa-diag-box">
                    <div class="wa-diag-label">Approved Templates</div>
                    <div class="wa-diag-val">
                      {{ approvedTemplateCount() }} Approved
                    </div>
                    <div class="wa-diag-sub">
                      {{ pendingTemplateCount() }} awaiting review ·
                      <button
                        type="button"
                        (click)="activeTab.set('templates')"
                        style="background:none;border:0;color:var(--adm-wa-accent);font-weight:700;cursor:pointer;padding:0;font-size:11.5px;">
                        View all →
                      </button>
                    </div>
                  </div>
                </div>

                <div class="wa-guide-grid">
                  <div class="wa-guide-card">
                    <div class="wa-guide-title">
                      <span class="wa-dot"></span>
                      <span>Starting a New Chat</span>
                    </div>
                    <p class="wa-guide-text">
                      Use an <strong>Approved Template</strong> whenever messaging a lead for the first time or running bulk campaigns.
                    </p>
                  </div>
                  <div class="wa-guide-card">
                    <div class="wa-guide-title">
                      <span class="wa-dot" style="background:var(--adm-blue-text);box-shadow:0 0 8px rgba(37,99,235,0.45);"></span>
                      <span>Replying to Customers</span>
                    </div>
                    <p class="wa-guide-text">
                      Once a customer messages you, freeform replies and AI auto-replies work openly for <strong>24 hours</strong>.
                    </p>
                  </div>
                </div>

                <div class="wa-flex-row" style="flex-wrap: wrap;">
                  <button type="button" (click)="activeTab.set('inbox')" class="wa-btn-primary">
                    Open Live Inbox →
                  </button>
                  <button type="button" (click)="activeTab.set('campaigns')" class="wa-btn-secondary">
                    New Bulk Campaign
                  </button>
                  <button type="button" (click)="activeTab.set('bot')" class="wa-btn-secondary">
                    Automation Settings
                  </button>
                </div>
              }
            </div>

            <!-- RIGHT: QUICK MESSAGE SENDER -->
            <div class="wa-col-5 wa-panel">
              <div class="wa-panel-header">
                <div>
                  <h2 class="wa-panel-title">Quick Send Message</h2>
                  <p class="wa-panel-sub">Send a single message or approved template to any contact</p>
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
                  placeholder="+91 98765 43210"
                  class="wa-input wa-mono" />
              </div>

              <div class="wa-choice-grid-2">
                <button
                  type="button"
                  (click)="testMode = 'template'"
                  class="wa-choice-btn is-center"
                  [class.is-green]="testMode === 'template'">
                  Template Message
                  <span class="wa-choice-hint">Start any new chat</span>
                </button>
                <button
                  type="button"
                  (click)="testMode = 'text'"
                  class="wa-choice-btn is-center"
                  [class.is-orange]="testMode === 'text'">
                  Direct Text
                  <span class="wa-choice-hint">24h active chats only</span>
                </button>
              </div>

              @if (testMode === 'template') {
                <div class="wa-field">
                  <label class="wa-label">Choose Template</label>
                  <select
                    [(ngModel)]="testTemplateName"
                    (ngModelChange)="onTestTemplateChange()"
                    class="wa-select">
                    <option value="">-- Select a message template --</option>
                    @for (tpl of orderedTemplates(); track tpl.id) {
                      <option [value]="tpl.name">
                        {{ formatOptionLabel(tpl) }}
                      </option>
                    }
                  </select>
                </div>

                @if (selectedTestTemplate(); as tpl) {
                  @if (tpl.status !== 'APPROVED') {
                    <div class="wa-alert wa-alert-warn">
                      <strong>{{ formatTemplateTitle(tpl.name) }}</strong> is currently <strong>{{ formatStatusLabel(tpl.status) }}</strong>. Please pick an Approved template to send immediately.
                    </div>
                  } @else if (tpl.category === 'MARKETING') {
                    <div class="wa-alert wa-alert-warn">
                      <strong>Marketing template:</strong> Meta enforces per-user frequency limits (#131049) on Marketing templates. Prefer a <strong>Utility</strong> template for 1-to-1 updates.
                    </div>
                  }
                  @if (hasTemplateImageHeader(tpl)) {
                    <div class="wa-subbox wa-stack-sm">
                      <label class="wa-label" style="margin: 0;">Header Banner Image</label>
                      @if (testHeaderImageUrl) {
                        <img
                          [src]="testHeaderImageUrl"
                          alt="Template banner preview"
                          style="width: 100%; max-height: 120px; object-fit: cover; border-radius: 8px; border: 1px solid var(--adm-border-strong);" />
                      }
                      <input
                        type="text"
                        [(ngModel)]="testHeaderImageUrl"
                        placeholder="https://... or /images/whatsapp/2nomad_crismistmas.png"
                        class="wa-input wa-mono" />
                    </div>
                  }
                } @else if (templates().length === 0) {
                  <div class="wa-alert wa-alert-info">
                    No templates found yet — create your first template in the <strong>Templates</strong> tab.
                  </div>
                }

                @if (testTemplateParams.length > 0) {
                  <div class="wa-subbox">
                    <label class="wa-label">Personalize Message Fields</label>
                    <div class="wa-stack-sm">
                      @for (p of testTemplateParams; track $index) {
                        <div class="wa-flex-row">
                          <span style="font-size: 11.5px; color: var(--adm-text-muted); width: 96px; flex-shrink: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                            {{ testTemplateParamSpecs[$index]?.label || ('Field ' + ($index + 1)) }}
                          </span>
                          <input
                            type="text"
                            [(ngModel)]="testTemplateParams[$index]"
                            [placeholder]="testTemplateParamSpecs[$index]?.example || ('Field ' + ($index + 1))"
                            class="wa-input" />
                        </div>
                      }
                    </div>
                  </div>
                }
              } @else {
                <div class="wa-alert wa-alert-info">
                  Direct text only delivers if <strong>{{ testPhone || 'this contact' }}</strong> has messaged your WhatsApp number within the last 24 hours.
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
                {{ isSendingTest() ? 'Sending...' : 'Send WhatsApp Message' }}
              </button>
            </div>
          </div>
        }

        @case ('inbox') {
          <app-whatsapp-inbox-tab [templates]="templates()" [initialPhone]="selectedInboxPhone()"></app-whatsapp-inbox-tab>
        }
        @case ('contacts') {
          <app-whatsapp-contacts-tab (openInInbox)="openContactInInbox($event)"></app-whatsapp-contacts-tab>
        }

        @case ('campaigns') {
          <app-whatsapp-campaigns-tab [templates]="templates()"></app-whatsapp-campaigns-tab>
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

        @case ('forms') {
          <app-whatsapp-forms-tab></app-whatsapp-forms-tab>
        }

        @case ('reports') {
          <app-whatsapp-reports-tab></app-whatsapp-reports-tab>
        }
      }
    </div>
  `,
})
export class WhatsAppHubComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  tabs: Array<{ id: HubTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'inbox', label: 'Inbox' },
    { id: 'contacts', label: 'Contacts' },
    { id: 'campaigns', label: 'Broadcasts' },
    { id: 'bot', label: 'Automations' },
    { id: 'templates', label: 'Templates' },
    { id: 'forms', label: 'Forms' },
    { id: 'reports', label: 'Reports' },
  ];

  activeTab = signal<HubTab>('overview');
  selectedInboxPhone = signal<string | null>(null);

  openContactInInbox(phone: string): void {
    this.selectedInboxPhone.set(phone);
    this.activeTab.set('inbox');
  }
  isLoading = signal(false);
  status = signal<WhatsAppHubStatusResponse | null>(null);
  templates = signal<WhatsAppTemplateRecord[]>([]);

  approvedTemplateCount = computed(
    () => this.templates().filter((t) => t.status === 'APPROVED').length
  );

  pendingTemplateCount = computed(
    () => this.templates().filter((t) => t.status === 'PENDING').length
  );

  selectedTestTemplate = computed(
    () => this.templates().find((t) => t.name === this.testTemplateName) || null
  );

  orderedTemplates = computed(() => sortTemplatesForReply(this.templates()));

  testPhone = '';
  testMode: 'text' | 'template' = 'template';
  testMessage =
    'Hello from 2NOMADS Transportation Design Studio & Academy! How can we assist you today?';
  testTemplateName = '';
  testTemplateLanguage = 'en';
  testTemplateParams: string[] = [];
  testTemplateParamSpecs: TemplateVariableSpec[] = [];
  testHeaderImageUrl = '';
  isSendingTest = signal(false);
  testFeedback = signal('');
  testError = signal(false);

  ngOnInit(): void {
    this.loadAll();
  }

  channelStatusLabel(st: WhatsAppHubStatusResponse): string {
    if (st.meta.connected) return 'Connected';
    if (st.meta.mockMode) return 'Sandbox Preview';
    return 'Disconnected';
  }

  formatTierLabel(tier?: string): string {
    switch (tier) {
      case 'TIER_250':
        return '250 new chats / day';
      case 'TIER_1K':
        return '1,000 new chats / day';
      case 'TIER_10K':
        return '10,000 new chats / day';
      case 'TIER_100K':
        return '100,000 new chats / day';
      case 'TIER_UNLIMITED':
        return 'Unlimited daily chats';
      default:
        return 'Standard Tier (250/day)';
    }
  }

  formatVerificationLabel(raw?: string): string {
    if (raw === 'verified') return 'Verified Business';
    if (raw === 'pending_submission' || raw === 'pending') return 'Verification in Progress';
    if (raw === 'rejected') return 'Needs Attention';
    return 'Active Account';
  }

  formatQualityLabel(rating?: string): string {
    if (rating === 'GREEN') return 'High Quality';
    if (rating === 'YELLOW') return 'Medium Quality';
    if (rating === 'RED') return 'Low Quality';
    return 'Healthy';
  }

  qualityColor(rating?: string): string {
    if (rating === 'GREEN') return 'var(--adm-green-text)';
    if (rating === 'YELLOW') return 'var(--adm-amber-text)';
    if (rating === 'RED') return 'var(--adm-red-text)';
    return 'var(--adm-text-strong)';
  }

  readonly formatTemplateTitle = formatTemplateTitle;
  readonly formatStatusLabel = formatTemplateStatusLabel;
  readonly formatOptionLabel = formatTemplateOptionLabel;
  readonly hasTemplateImageHeader = hasTemplateImageHeader;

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
          const ordered = sortTemplatesForReply(list);
          this.testTemplateName = ordered[0].name;
          this.onTestTemplateChange();
        }
      },
    });
  }

  onTestTemplateChange(): void {
    const tpl = this.templates().find((t) => t.name === this.testTemplateName);
    if (!tpl) {
      this.testTemplateParams = [];
      this.testTemplateParamSpecs = [];
      this.testHeaderImageUrl = '';
      return;
    }
    this.testTemplateLanguage = tpl.language || 'en';
    this.testHeaderImageUrl = hasTemplateImageHeader(tpl)
      ? getDefaultTemplateHeaderImage(tpl)
      : '';
    const specs = getTemplateBodyVariableSpecs(tpl);
    this.testTemplateParamSpecs = specs;
    const defaults = ['Designer', 'Transportation Design', 'Pune Studio'];
    this.testTemplateParams = specs.map((spec, i) => spec.example || defaults[i] || `Value ${i + 1}`);
  }

  sendQuickTest(): void {
    this.testFeedback.set('');
    if (!this.testPhone.trim()) {
      this.testError.set(true);
      this.testFeedback.set('Please enter a recipient mobile number.');
      return;
    }
    const tpl = this.testMode === 'template' ? this.selectedTestTemplate() : null;
    if (this.testMode === 'template') {
      if (!this.testTemplateName) {
        this.testError.set(true);
        this.testFeedback.set('Please select a message template.');
        return;
      }
      if (tpl && tpl.status !== 'APPROVED') {
        this.testError.set(true);
        this.testFeedback.set(
          `"${this.formatTemplateTitle(tpl.name)}" is ${this.formatStatusLabel(tpl.status)}. Only Approved templates can be sent.`
        );
        return;
      }
      if (tpl && hasTemplateImageHeader(tpl) && !this.testHeaderImageUrl.trim()) {
        this.testError.set(true);
        this.testFeedback.set('Please provide a valid HTTPS Header Image URL for this template.');
        return;
      }
      if (this.testTemplateParams.some((p) => !p.trim())) {
        this.testError.set(true);
        this.testFeedback.set('Please fill in all dynamic template fields before sending.');
        return;
      }
    }

    const resolvedLanguage = tpl?.language || this.testTemplateLanguage || 'en';
    this.isSendingTest.set(true);
    this.adminApi
      .sendQuickWhatsAppTest({
        phoneNumber: this.testPhone.trim(),
        mode: this.testMode,
        message: this.testMode === 'text' ? this.testMessage : undefined,
        templateName: this.testMode === 'template' ? this.testTemplateName : undefined,
        languageCode: resolvedLanguage,
        templateParams:
          this.testMode === 'template' ? this.testTemplateParams.map((p) => p.trim()) : undefined,
        headerImageUrl:
          this.testMode === 'template' && this.testHeaderImageUrl.trim()
            ? this.testHeaderImageUrl.trim()
            : undefined,
      })
      .subscribe({
        next: (res) => {
          this.isSendingTest.set(false);
          this.testError.set(!res.success);
          if (res.success) {
            this.testFeedback.set(
              this.testMode === 'text'
                ? 'Message dispatched. Delivery works when the contact replied within the last 24h.'
                : 'Template message dispatched successfully.'
            );
          } else {
            this.testFeedback.set(formatWhatsAppErrorMessage(res.message || 'Could not send message.'));
          }
          this.loadAll();
        },
        error: (err) => {
          this.isSendingTest.set(false);
          this.testError.set(true);
          this.testFeedback.set(
            formatWhatsAppErrorMessage(err?.error?.message || 'Could not send message.')
          );
        },
      });
  }
}
