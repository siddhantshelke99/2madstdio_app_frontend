import { Component, Input, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  AudienceRecipientCandidate,
  WhatsAppCampaignRecipientRecord,
  WhatsAppCampaignRecord,
  WhatsAppTemplateRecord,
} from '../../services/admin-api.service';
import { Course } from '../../../models/course.model';

@Component({
  selector: 'app-whatsapp-campaigns-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-stack-lg">
      <!-- BUILDER + PREVIEW GRID -->
      <div class="wa-grid-12">
        <!-- LEFT: CAMPAIGN BUILDER -->
        <div class="wa-col-7 wa-panel">
          <div class="wa-panel-header">
            <div>
              <h2 class="wa-panel-title">Create Bulk Campaign</h2>
              <p class="wa-panel-sub">Target Students, Studio Inquiries, or custom CSV/phone lists.</p>
            </div>
            <span class="wa-badge wa-badge-green">Bulk Dispatch</span>
          </div>

          @if (bannerMessage()) {
            <div class="wa-alert" [class.wa-alert-success]="!bannerError()" [class.wa-alert-error]="bannerError()">
              {{ bannerMessage() }}
            </div>
          }

          <div class="wa-field">
            <label class="wa-label">Campaign Name *</label>
            <input
              type="text"
              [(ngModel)]="campaignName"
              placeholder="e.g. Season 01 Admissions Reminder — Batch Feb"
              class="wa-input" />
          </div>

          <div class="wa-field">
            <label class="wa-label">Audience Source</label>
            <div class="wa-choice-grid-4">
              @for (src of audienceSources; track src.id) {
                <button
                  type="button"
                  (click)="audienceSource = src.id; previewAudience()"
                  class="wa-choice-btn"
                  [class.is-green]="audienceSource === src.id">
                  <span>{{ src.label }}</span>
                  <span class="wa-choice-hint">{{ src.hint }}</span>
                </button>
              }
            </div>
          </div>

          @if (audienceSource === 'students' || audienceSource === 'all_crm') {
            <div class="wa-subbox wa-field-row">
              <div>
                <label class="wa-label">Student Status</label>
                <select [(ngModel)]="studentStatus" (ngModelChange)="previewAudience()" class="wa-select">
                  <option value="">All Statuses</option>
                  <option value="new">New Applicants</option>
                  <option value="contacted">Contacted</option>
                  <option value="enrolled">Enrolled</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>
              <div>
                <label class="wa-label">Course Filter</label>
                <select [(ngModel)]="courseId" (ngModelChange)="previewAudience()" class="wa-select">
                  <option value="">All Courses</option>
                  @for (c of courses(); track c.id) {
                    <option [value]="c.id">{{ c.title }}</option>
                  }
                </select>
              </div>
            </div>
          }

          @if (audienceSource === 'inquiries' || audienceSource === 'all_crm') {
            <div class="wa-subbox wa-field-row">
              <div>
                <label class="wa-label">Inquiry Type</label>
                <select [(ngModel)]="inquiryType" (ngModelChange)="previewAudience()" class="wa-select">
                  <option value="">All Inquiry Types</option>
                  <option value="studio_project">Studio OEM Project</option>
                  <option value="academy_general">Academy General</option>
                </select>
              </div>
              <div>
                <label class="wa-label">Inquiry Status</label>
                <select [(ngModel)]="inquiryStatus" (ngModelChange)="previewAudience()" class="wa-select">
                  <option value="">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
          }

          @if (audienceSource === 'custom_numbers') {
            <div class="wa-field">
              <label class="wa-label">
                Paste Numbers or CSV (e.g. "Aarav, 9876543210" or one number per line)
              </label>
              <textarea
                rows="3"
                [(ngModel)]="customNumbersText"
                (blur)="previewAudience()"
                placeholder="Rohan Patil, +91 98765 43210&#10;9123456789"
                class="wa-textarea wa-mono"></textarea>
            </div>
          }

          <div class="wa-subbox wa-flex-between">
            <div style="font-size: 12.5px; color: rgba(255,255,255,0.8);">
              Matched Audience:
              <strong style="color: #25d366; margin-left: 6px;">{{ previewRecipients().length }} unique recipients</strong>
            </div>
            <button type="button" (click)="previewAudience()" class="wa-btn-secondary">
              {{ isPreviewing() ? 'Scanning...' : 'Refresh Audience' }}
            </button>
          </div>

          <div class="wa-field">
            <label class="wa-label">Message Mode</label>
            <div class="wa-choice-grid-2">
              <button
                type="button"
                (click)="messageMode = 'template'"
                class="wa-choice-btn is-center"
                [class.is-green]="messageMode === 'template'">
                Meta Approved Template
                <span class="wa-choice-hint">Works for any cold or warm contact</span>
              </button>
              <button
                type="button"
                (click)="messageMode = 'text'"
                class="wa-choice-btn is-center"
                [class.is-orange]="messageMode === 'text'">
                Freeform Text (24h Window)
                <span class="wa-choice-hint">Only recent active chats</span>
              </button>
            </div>
          </div>

          @if (messageMode === 'template') {
            <div class="wa-subbox">
              <div class="wa-field-row">
                <div>
                  <label class="wa-label">Select Approved Template</label>
                  <select
                    [(ngModel)]="selectedTemplateName"
                    (ngModelChange)="onTemplateSelected()"
                    class="wa-select">
                    <option value="">-- Choose a Meta template --</option>
                    @for (t of approvedTemplates(); track t.id) {
                      <option [value]="t.name">{{ t.name }} ({{ t.language }} · {{ t.category }})</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="wa-label">Language Code</label>
                  <input type="text" [(ngModel)]="languageCode" placeholder="en" class="wa-input wa-mono" />
                </div>
              </div>

              @if (approvedTemplates().length === 0) {
                <div class="wa-alert wa-alert-warn">
                  No <strong>APPROVED</strong> templates found yet on WABA. Once Meta approves your template in <strong>Meta Templates</strong>, select it here to send bulk outreach.
                </div>
              }

              <div>
                <div class="wa-flex-between" style="margin-bottom: 8px;">
                  <label class="wa-label" style="margin: 0;">
                    Template Body Variables (<span ngNonBindable>{{1}}, {{2}}</span>) — supports <span ngNonBindable>{{name}}, {{course}}</span>
                  </label>
                  <button
                    type="button"
                    (click)="addTemplateParam()"
                    style="background:none;border:0;color:#25d366;font-size:11.5px;font-weight:700;cursor:pointer;">
                    + Add Variable
                  </button>
                </div>
                <div class="wa-stack-sm">
                  @for (param of templateParams; track $index) {
                    <div class="wa-flex-row">
                      <span class="wa-mono" style="font-size: 11px; color: rgba(255,255,255,0.45); width: 42px;">{{ '{{' + ($index + 1) + '}}' }}</span>
                      <input
                        type="text"
                        [(ngModel)]="templateParams[$index]"
                        [placeholder]="'e.g. {{name}} or {{course}}'"
                        class="wa-input" />
                      <button type="button" (click)="removeTemplateParam($index)" class="wa-btn-danger">✕</button>
                    </div>
                  }
                </div>
              </div>
            </div>
          } @else {
            <div class="wa-field">
              <div class="wa-alert wa-alert-warn">
                Meta only delivers freeform text messages if the recipient messaged your WhatsApp number within the past 24 hours. Use a Meta Approved Template for outreach to older leads.
              </div>
              <textarea
                rows="5"
                [(ngModel)]="messageBody"
                [placeholder]="'Hello {{name}}, welcome to 2NOMADS Transportation Design Studio & Academy!'"
                class="wa-textarea"></textarea>
              <div class="wa-chip-row">
                <span style="font-size: 11px; color: rgba(255,255,255,0.45);">Insert tag:</span>
                <button type="button" (click)="appendToken('{{name}}')" class="wa-chip-btn">+ <span ngNonBindable>{{name}}</span></button>
                <button type="button" (click)="appendToken('{{course}}')" class="wa-chip-btn">+ <span ngNonBindable>{{course}}</span></button>
                <button type="button" (click)="appendToken('{{phone}}')" class="wa-chip-btn">+ <span ngNonBindable>{{phone}}</span></button>
              </div>
            </div>
          }

          <div class="wa-flex-end" style="padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.08);">
            <button type="button" [disabled]="isSubmitting()" (click)="submitCampaign(false)" class="wa-btn-secondary">
              Save as Draft
            </button>
            <button
              type="button"
              [disabled]="isSubmitting() || previewRecipients().length === 0"
              (click)="submitCampaign(true)"
              class="wa-btn-primary">
              {{ isSubmitting() ? 'Launching...' : 'Launch Bulk Campaign (' + previewRecipients().length + ')' }}
            </button>
          </div>
        </div>

        <!-- RIGHT: LIVE WHATSAPP PREVIEW + AUDIENCE SAMPLE -->
        <div class="wa-col-5 wa-stack-md">
          <div class="wa-panel">
            <div class="wa-panel-header">
              <h3 class="wa-panel-title" style="font-size: 14px;">WhatsApp Delivery Preview</h3>
              <span class="wa-badge wa-badge-green">2Nomad Studio</span>
            </div>

            <div class="wa-phone-shell">
              <div class="wa-phone-top">
                <div class="wa-avatar">2N</div>
                <div>
                  <div style="font-size: 12.5px; font-weight: 700; color: #ffffff;">2Nomad Studio</div>
                  <div style="font-size: 10.5px; color: #25d366;">+91 73859 33321 · Official Business</div>
                </div>
              </div>
              <div class="wa-phone-canvas">
                <div class="wa-bubble-out">
                  {{ livePreviewText() }}
                  <div style="font-size: 10px; color: rgba(255,255,255,0.65); text-align: right; margin-top: 6px;">12:00 PM ✓✓</div>
                </div>
              </div>
            </div>
          </div>

          <div class="wa-panel">
            <div class="wa-panel-header">
              <h3 class="wa-panel-title" style="font-size: 14px;">Matched Recipients Sample</h3>
              <span class="wa-mono" style="font-size: 11px; color: rgba(255,255,255,0.55);">{{ previewRecipients().length }} total</span>
            </div>
            <div class="wa-scroll-list">
              @for (r of previewRecipients().slice(0, 25); track r.phoneNumber) {
                <div class="wa-recipient-row">
                  <div>
                    <div style="font-weight: 700; color: #ffffff;">{{ r.recipientName }}</div>
                    <div style="font-size: 10.5px; color: rgba(255,255,255,0.5); margin-top: 2px;">{{ r.courseTitle || r.sourceType }}</div>
                  </div>
                  <span class="wa-mono" style="font-size: 11.5px; color: #25d366;">+{{ r.phoneNumber }}</span>
                </div>
              } @empty {
                <div style="font-size: 12px; color: rgba(255,255,255,0.45); text-align: center; padding: 24px;">
                  No contacts matched current audience filters.
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- CAMPAIGN HISTORY TABLE -->
      <div class="wa-table-wrap">
        <div class="wa-table-head">
          <div>
            <h3 class="wa-panel-title" style="font-size: 15px;">Bulk Campaign History &amp; Delivery Status</h3>
            <p class="wa-panel-sub">Real-time webhook delivery tracking (Sent → Delivered → Read).</p>
          </div>
          <button type="button" (click)="loadCampaigns()" class="wa-btn-secondary">Refresh</button>
        </div>

        <div style="overflow-x: auto;">
          <table class="wa-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Mode / Template</th>
                <th>Status</th>
                <th>Delivery Funnel</th>
                <th>Launched</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of campaigns(); track c.id) {
                <tr>
                  <td>
                    <div style="font-weight: 700; color: #ffffff;">{{ c.name }}</div>
                    <div style="font-size: 10.5px; color: rgba(255,255,255,0.5); text-transform: uppercase; margin-top: 2px;">
                      {{ c.audienceSource }} · {{ c.totalRecipients }} contacts
                    </div>
                  </td>
                  <td class="wa-mono" style="font-size: 11.5px;">
                    {{ c.messageMode === 'template' ? c.templateName : 'Freeform Text' }}
                  </td>
                  <td>
                    <span
                      class="wa-badge"
                      [class.wa-badge-green]="c.status === 'completed'"
                      [class.wa-badge-amber]="c.status === 'running' || c.status === 'partial'"
                      [class.wa-badge-red]="c.status === 'failed'"
                      [class.wa-badge-muted]="c.status === 'draft'">
                      {{ c.status }}
                    </span>
                  </td>
                  <td class="wa-mono" style="font-size: 11.5px;">
                    <span>{{ c.sentCount }}/{{ c.totalRecipients }} sent</span>
                    <span style="opacity: 0.35; margin: 0 4px;">·</span>
                    <span style="color: #38bdf8;">{{ c.deliveredCount }} deliv</span>
                    <span style="opacity: 0.35; margin: 0 4px;">·</span>
                    <span style="color: #25d366;">{{ c.readCount }} read</span>
                    @if (c.failedCount > 0) {
                      <span style="opacity: 0.35; margin: 0 4px;">·</span>
                      <span style="color: #f87171;">{{ c.failedCount }} failed</span>
                    }
                  </td>
                  <td class="wa-mono" style="font-size: 11px; color: rgba(255,255,255,0.5);">
                    {{ (c.launchedAt || c.createdAt) | date:'short' }}
                  </td>
                  <td style="text-align: right; white-space: nowrap;">
                    <div class="wa-flex-end">
                      <button type="button" (click)="openCampaignDetail(c.id)" class="wa-btn-secondary">
                        Recipients
                      </button>
                      @if (c.status === 'draft') {
                        <button type="button" (click)="launchOrRetry(c.id, false)" class="wa-btn-primary">
                          Launch
                        </button>
                      } @else if (c.failedCount > 0 && c.status !== 'running') {
                        <button type="button" (click)="launchOrRetry(c.id, true)" class="wa-btn-orange">
                          Retry Failed
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" style="padding: 36px; text-align: center; color: rgba(255,255,255,0.45); font-style: italic;">
                    No bulk WhatsApp campaigns yet. Build and launch your first campaign above.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- CAMPAIGN RECIPIENTS DRILL-DOWN MODAL -->
      @if (activeDetail(); as detail) {
        <div class="wa-modal-backdrop" (click)="activeDetail.set(null)">
          <div class="wa-modal-card" (click)="$event.stopPropagation()">
            <div class="wa-modal-head">
              <div>
                <h3 class="wa-panel-title">{{ detail.campaign.name }}</h3>
                <p class="wa-panel-sub">
                  {{ detail.recipients.length }} recipients · {{ detail.campaign.sentCount }} sent · {{ detail.campaign.failedCount }} failed
                </p>
              </div>
              <button type="button" (click)="activeDetail.set(null)" class="wa-btn-secondary">✕</button>
            </div>
            <div class="wa-modal-body wa-stack-sm">
              @for (r of detail.recipients; track r.id) {
                <div class="wa-recipient-row">
                  <div>
                    <div style="font-weight: 700; color: #ffffff;">{{ r.recipientName || 'Contact' }}</div>
                    <div class="wa-mono" style="font-size: 11px; color: rgba(255,255,255,0.5);">+{{ r.phoneNumber }}</div>
                    @if (r.errorMessage) {
                      <div style="font-size: 11px; color: #f87171; margin-top: 4px;">{{ r.errorMessage }}</div>
                    }
                  </div>
                  <span
                    class="wa-badge"
                    [class.wa-badge-green]="r.status === 'sent' || r.status === 'delivered' || r.status === 'read'"
                    [class.wa-badge-red]="r.status === 'failed'"
                    [class.wa-badge-muted]="r.status === 'pending'">
                    {{ r.status }}
                  </span>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class WhatsAppCampaignsTabComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  @Input() templates: WhatsAppTemplateRecord[] = [];

  audienceSources: Array<{ id: 'students' | 'inquiries' | 'all_crm' | 'custom_numbers'; label: string; hint: string }> = [
    { id: 'students', label: 'Students', hint: 'Academy leads' },
    { id: 'inquiries', label: 'Inquiries', hint: 'Studio RFPs' },
    { id: 'all_crm', label: 'All CRM', hint: 'Combined' },
    { id: 'custom_numbers', label: 'Custom / CSV', hint: 'Paste list' },
  ];

  courses = signal<Course[]>([]);
  campaigns = signal<WhatsAppCampaignRecord[]>([]);
  previewRecipients = signal<AudienceRecipientCandidate[]>([]);
  isPreviewing = signal(false);
  isSubmitting = signal(false);
  bannerMessage = signal('');
  bannerError = signal(false);
  activeDetail = signal<{
    campaign: WhatsAppCampaignRecord;
    recipients: WhatsAppCampaignRecipientRecord[];
  } | null>(null);

  campaignName = '';
  audienceSource: 'students' | 'inquiries' | 'all_crm' | 'custom_numbers' = 'students';
  studentStatus = '';
  courseId = '';
  inquiryType = '';
  inquiryStatus = '';
  customNumbersText = '';
  messageMode: 'template' | 'text' = 'template';
  selectedTemplateName = '';
  languageCode = 'en';
  templateParams: string[] = [];
  messageBody = '';

  approvedTemplates = computed(() =>
    (this.templates || []).filter((t) => t.status === 'APPROVED')
  );

  livePreviewText = computed(() => {
    const sampleName = this.previewRecipients()[0]?.recipientName || 'Aarav Sharma';
    const sampleCourse = this.previewRecipients()[0]?.courseTitle || 'Transportation Design';
    if (this.messageMode === 'text') {
      return (this.messageBody || 'Compose your bulk message on the left...')
        .replace(/\{\{\s*name\s*\}\}/gi, sampleName)
        .replace(/\{\{\s*course\s*\}\}/gi, sampleCourse);
    }
    const tpl = this.templates.find((t) => t.name === this.selectedTemplateName);
    const bodyComp = tpl?.components?.find((c) => c.type === 'BODY');
    if (!bodyComp?.text) {
      return this.selectedTemplateName
        ? `Template "${this.selectedTemplateName}" (${this.languageCode})`
        : 'Select an approved Meta template to preview.';
    }
    let rendered = bodyComp.text;
    this.templateParams.forEach((p, idx) => {
      const val = (p || `Param ${idx + 1}`)
        .replace(/\{\{\s*name\s*\}\}/gi, sampleName)
        .replace(/\{\{\s*course\s*\}\}/gi, sampleCourse);
      rendered = rendered.replace(new RegExp(`\\{\\{${idx + 1}\\}\\}`, 'g'), val);
    });
    return rendered;
  });

  ngOnInit(): void {
    this.loadCourses();
    this.loadCampaigns();
    this.previewAudience();
  }

  loadCourses(): void {
    this.adminApi.getCourses({ limit: 100 }).subscribe({
      next: (res) => {
        if (res.data) this.courses.set(res.data);
      },
    });
  }

  loadCampaigns(): void {
    this.adminApi.getWhatsAppCampaigns().subscribe({
      next: (res) => {
        if (res.data) this.campaigns.set(res.data);
      },
    });
  }

  previewAudience(): void {
    this.isPreviewing.set(true);
    this.adminApi
      .previewWhatsAppAudience({
        audienceSource: this.audienceSource,
        audienceFilters: {
          studentStatus: this.studentStatus || undefined,
          courseId: this.courseId || undefined,
          inquiryType: this.inquiryType || undefined,
          inquiryStatus: this.inquiryStatus || undefined,
        },
        customNumbersText: this.customNumbersText || undefined,
      })
      .subscribe({
        next: (res) => {
          this.previewRecipients.set(res.data?.recipients || []);
          this.isPreviewing.set(false);
        },
        error: () => {
          this.isPreviewing.set(false);
        },
      });
  }

  onTemplateSelected(): void {
    const tpl = this.templates.find((t) => t.name === this.selectedTemplateName);
    if (!tpl) return;
    this.languageCode = tpl.language || 'en';
    const bodyText = tpl.components?.find((c) => c.type === 'BODY')?.text || '';
    const matches = bodyText.match(/\{\{\d+\}\}/g) || [];
    const maxIdx = matches.reduce((max, token) => {
      const num = parseInt(token.replace(/\D/g, ''), 10);
      return Number.isFinite(num) ? Math.max(max, num) : max;
    }, 0);
    this.templateParams = Array.from({ length: maxIdx }, (_, i) => (i === 0 ? '{{name}}' : ''));
    this.messageBody = bodyText;
  }

  addTemplateParam(): void {
    this.templateParams = [...this.templateParams, ''];
  }

  removeTemplateParam(index: number): void {
    this.templateParams = this.templateParams.filter((_, i) => i !== index);
  }

  appendToken(token: string): void {
    this.messageBody = `${this.messageBody}${this.messageBody ? ' ' : ''}${token}`;
  }

  submitCampaign(launchNow: boolean): void {
    this.bannerMessage.set('');
    if (!this.campaignName.trim()) {
      this.bannerError.set(true);
      this.bannerMessage.set('Please enter a campaign name.');
      return;
    }
    if (this.messageMode === 'template' && !this.selectedTemplateName) {
      this.bannerError.set(true);
      this.bannerMessage.set('Please select a Meta approved template or switch to Freeform Text.');
      return;
    }
    if (this.messageMode === 'text' && !this.messageBody.trim()) {
      this.bannerError.set(true);
      this.bannerMessage.set('Please enter a message body.');
      return;
    }

    this.isSubmitting.set(true);
    this.adminApi
      .createWhatsAppCampaign({
        name: this.campaignName.trim(),
        audienceSource: this.audienceSource,
        audienceFilters: {
          studentStatus: this.studentStatus || undefined,
          courseId: this.courseId || undefined,
          inquiryType: this.inquiryType || undefined,
          inquiryStatus: this.inquiryStatus || undefined,
        },
        customNumbersText: this.customNumbersText || undefined,
        messageMode: this.messageMode,
        templateName: this.messageMode === 'template' ? this.selectedTemplateName : undefined,
        languageCode: this.languageCode || 'en',
        templateParams: this.templateParams,
        messageBody: this.messageBody,
        launchNow,
      })
      .subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          this.bannerError.set(false);
          this.bannerMessage.set(res.message || 'Campaign created.');
          this.campaignName = '';
          this.loadCampaigns();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.bannerError.set(true);
          this.bannerMessage.set(err?.error?.message || 'Failed to create campaign.');
        },
      });
  }

  openCampaignDetail(id: string): void {
    this.adminApi.getWhatsAppCampaignDetails(id).subscribe({
      next: (res) => {
        if (res.data) this.activeDetail.set(res.data);
      },
    });
  }

  launchOrRetry(id: string, retryFailed: boolean): void {
    this.adminApi.launchWhatsAppCampaign(id, retryFailed).subscribe({
      next: () => {
        this.loadCampaigns();
      },
    });
  }
}
