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
import {
  TemplateVariableSpec,
  buildTemplatePreview,
  formatTemplateTitle,
  formatWhatsAppErrorMessage,
  getContactInitials,
  getDefaultTemplateHeaderImage,
  getTemplateBodyVariableSpecs,
  hasTemplateImageHeader,
} from './whatsapp-format.utils';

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
              <h2 class="wa-panel-title">Create Broadcast Campaign</h2>
              <p class="wa-panel-sub">Send personalized updates to students, inquiries, or custom contact lists.</p>
            </div>
            <span class="wa-badge wa-badge-green">Bulk Messaging</span>
          </div>

          @if (bannerMessage()) {
            <div class="wa-alert" [class.wa-alert-success]="!bannerError()" [class.wa-alert-error]="bannerError()">
              {{ bannerMessage() }}
            </div>
          }

          <!-- STEP 1: CAMPAIGN & AUDIENCE -->
          <div class="wa-section-label">
            <span class="wa-step-num">1</span>
            <span>Campaign &amp; Target Audience</span>
          </div>

          <div class="wa-field">
            <label class="wa-label">Campaign Title *</label>
            <input
              type="text"
              [(ngModel)]="campaignName"
              placeholder="e.g. February Batch Seat Reminder"
              class="wa-input" />
          </div>

          <div class="wa-field">
            <label class="wa-label">Select Recipients</label>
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
                <label class="wa-label">Student Stage</label>
                <select [(ngModel)]="studentStatus" (ngModelChange)="previewAudience()" class="wa-select">
                  <option value="">All Students</option>
                  <option value="new">New Applicants</option>
                  <option value="contacted">Contacted</option>
                  <option value="enrolled">Enrolled</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>
              <div>
                <label class="wa-label">Course Interest</label>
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
                <label class="wa-label">Inquiry Category</label>
                <select [(ngModel)]="inquiryType" (ngModelChange)="previewAudience()" class="wa-select">
                  <option value="">All Categories</option>
                  <option value="studio_project">Studio Design Project</option>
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
                Phone List (e.g. "Aarav, +91 98765 43210" — one per line)
              </label>
              <textarea
                rows="3"
                [(ngModel)]="customNumbersText"
                (blur)="previewAudience()"
                placeholder="Rohan Patil, +91 98765 43210&#10;9123456789"
                class="wa-textarea wa-mono"></textarea>
            </div>
          }

          <div class="wa-subbox wa-flex-between" style="margin-bottom: 20px;">
            <div style="font-size: 13px; color: rgba(255,255,255,0.85);">
              Audience Size:
              <strong style="color: #25d366; margin-left: 6px;">{{ previewRecipients().length }} unique contacts</strong>
            </div>
            <button type="button" (click)="previewAudience()" class="wa-btn-secondary">
              {{ isPreviewing() ? 'Updating...' : 'Refresh List' }}
            </button>
          </div>

          <!-- STEP 2: MESSAGE CONTENT -->
          <div class="wa-section-label">
            <span class="wa-step-num">2</span>
            <span>Message Content</span>
          </div>

          <div class="wa-choice-grid-2">
            <button
              type="button"
              (click)="messageMode = 'template'"
              class="wa-choice-btn is-center"
              [class.is-green]="messageMode === 'template'">
              Approved Template
              <span class="wa-choice-hint">Reaches any contact anytime</span>
            </button>
            <button
              type="button"
              (click)="messageMode = 'text'"
              class="wa-choice-btn is-center"
              [class.is-orange]="messageMode === 'text'">
              Custom Text
              <span class="wa-choice-hint">Only active 24h conversations</span>
            </button>
          </div>

          @if (messageMode === 'template') {
            <div class="wa-subbox">
              <div class="wa-field">
                <label class="wa-label">Select Approved Template</label>
                <select
                  [(ngModel)]="selectedTemplateName"
                  (ngModelChange)="onTemplateSelected()"
                  class="wa-select">
                  <option value="">-- Choose a template --</option>
                  @for (t of approvedTemplates(); track t.id) {
                    <option [value]="t.name">{{ formatTemplateTitle(t.name) }} ({{ t.category }})</option>
                  }
                </select>
              </div>

              @if (approvedTemplates().length === 0) {
                <div class="wa-alert wa-alert-warn">
                  No approved templates available yet. Create or wait for approval in the <strong>Templates</strong> tab first.
                </div>
              }

              @if (selectedTemplateHasImageHeader()) {
                <div class="wa-field" style="margin-top: 10px;">
                  <label class="wa-label">Header Banner Image</label>
                  <div class="wa-flex-row" style="margin-bottom: 6px; flex-wrap: wrap;">
                    <button
                      type="button"
                      (click)="headerImageUrl = '/images/whatsapp/2nomad_crismistmas.png'"
                      class="wa-chip-btn">
                      Use Christmas Banner
                    </button>
                    <button
                      type="button"
                      (click)="headerImageUrl = '/images/whatsapp/2nomad_newyear.png'"
                      class="wa-chip-btn">
                      Use New Year Banner
                    </button>
                  </div>
                  <input
                    type="text"
                    [(ngModel)]="headerImageUrl"
                    placeholder="https://... or /images/whatsapp/2nomad_crismistmas.png"
                    class="wa-input wa-mono" />
                </div>
              }

              @if (templateParams.length > 0 || selectedTemplateName) {
                <div>
                  <div class="wa-flex-between" style="margin-bottom: 8px;">
                    <label class="wa-label" style="margin: 0;">
                      Dynamic Fields (supports auto-fill tags like <span ngNonBindable>{{name}}, {{course}}</span>)
                    </label>
                    <button
                      type="button"
                      (click)="addTemplateParam()"
                      style="background:none;border:0;color:#25d366;font-size:11.5px;font-weight:700;cursor:pointer;">
                      + Add Field
                    </button>
                  </div>
                  <div class="wa-stack-sm">
                    @for (param of templateParams; track $index) {
                      <div class="wa-flex-row">
                        <span style="font-size: 11.5px; color: rgba(255,255,255,0.55); width: 92px; flex-shrink: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                          {{ templateParamSpecs[$index]?.label || ('Field ' + ($index + 1)) }}
                        </span>
                        <input
                          type="text"
                          [(ngModel)]="templateParams[$index]"
                          [placeholder]="templateParamSpecs[$index]?.example || 'e.g. {{name}} or {{course}}'"
                          class="wa-input" />
                        <button type="button" (click)="removeTemplateParam($index)" class="wa-btn-danger">✕</button>
                      </div>
                    }
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="wa-field">
              <div class="wa-alert wa-alert-info">
                Custom text only delivers to contacts who messaged you in the past 24 hours. Choose <strong>Approved Template</strong> for cold outreach.
              </div>
              <textarea
                rows="5"
                [(ngModel)]="messageBody"
                [placeholder]="'Hello {{name}}, welcome to 2NOMADS Transportation Design Studio & Academy!'"
                class="wa-textarea"></textarea>
              <div class="wa-chip-row">
                <span style="font-size: 11.5px; color: rgba(255,255,255,0.5);">Personalize:</span>
                <button type="button" (click)="appendToken('{{name}}')" class="wa-chip-btn">+ Contact Name</button>
                <button type="button" (click)="appendToken('{{course}}')" class="wa-chip-btn">+ Course Name</button>
                <button type="button" (click)="appendToken('{{phone}}')" class="wa-chip-btn">+ Phone Number</button>
              </div>
            </div>
          }

          <div class="wa-flex-end" style="padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.08);">
            <button type="button" [disabled]="isSubmitting()" (click)="submitCampaign(false)" class="wa-btn-secondary">
              Save Draft
            </button>
            <button
              type="button"
              [disabled]="isSubmitting() || previewRecipients().length === 0"
              (click)="submitCampaign(true)"
              class="wa-btn-primary">
              {{ isSubmitting() ? 'Sending...' : 'Send Campaign (' + previewRecipients().length + ' Contacts)' }}
            </button>
          </div>
        </div>

        <!-- RIGHT: LIVE WHATSAPP PREVIEW + AUDIENCE SAMPLE -->
        <div class="wa-col-5 wa-stack-md">
          <div class="wa-panel">
            <div class="wa-panel-header">
              <h3 class="wa-panel-title" style="font-size: 14.5px;">Customer Message Preview</h3>
              <span class="wa-badge wa-badge-green">WhatsApp Preview</span>
            </div>

            <div class="wa-phone-shell">
              <div class="wa-phone-top">
                <div class="wa-avatar">2N</div>
                <div>
                  <div style="font-size: 13px; font-weight: 700; color: #ffffff;">2Nomad Studio</div>
                  <div style="font-size: 11px; color: #6ee7b7;">+91 73859 33321 · Business Account</div>
                </div>
              </div>
              <div class="wa-phone-canvas">
                <div class="wa-bubble-out" style="padding: 0; overflow: hidden;">
                  @if (livePreview().headerImage; as headerImg) {
                    <img
                      [src]="headerImg"
                      alt="Template header preview"
                      style="width: 100%; max-height: 155px; object-fit: cover; display: block;" />
                  }
                  <div style="padding: 10px 14px;">
                    @if (livePreview().headerText) {
                      <div style="font-size: 12.5px; font-weight: 700; color: #ffffff; margin-bottom: 5px;">
                        {{ livePreview().headerText }}
                      </div>
                    }
                    <div>{{ livePreview().bodyText }}</div>
                    @if (livePreview().footerText) {
                      <div style="font-size: 10.5px; color: rgba(255,255,255,0.62); margin-top: 6px;">
                        {{ livePreview().footerText }}
                      </div>
                    }
                    @if (livePreview().buttons.length > 0) {
                      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; padding-top: 7px; border-top: 1px solid rgba(255,255,255,0.16);">
                        @for (btn of livePreview().buttons; track $index) {
                          <span style="font-size: 11px; font-weight: 700; color: #93c5fd;">
                            {{ btn.type === 'URL' ? '↗ ' : '↩ ' }}{{ btn.text }}
                          </span>
                        }
                      </div>
                    }
                    <div style="font-size: 10px; color: rgba(255,255,255,0.65); text-align: right; margin-top: 6px;">12:00 PM ✓✓</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="wa-panel">
            <div class="wa-panel-header">
              <h3 class="wa-panel-title" style="font-size: 14.5px;">Matched Contacts</h3>
              <span class="wa-badge wa-badge-muted">{{ previewRecipients().length }} contacts</span>
            </div>
            <div class="wa-scroll-list">
              @for (r of previewRecipients().slice(0, 25); track r.phoneNumber) {
                <div class="wa-recipient-row">
                  <div class="wa-flex-row">
                    <div class="wa-avatar is-contact" style="width: 30px; height: 30px; font-size: 10.5px;">
                      {{ getInitials(r.recipientName) }}
                    </div>
                    <div>
                      <div style="font-weight: 700; color: #ffffff;">{{ r.recipientName }}</div>
                      <div style="font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 1px;">
                        {{ r.courseTitle || (r.sourceType === 'inquiry' ? 'Studio Inquiry' : 'Contact') }}
                      </div>
                    </div>
                  </div>
                  <span class="wa-mono" style="font-size: 11.5px; color: #6ee7b7;">+{{ r.phoneNumber }}</span>
                </div>
              } @empty {
                <div style="font-size: 12.5px; color: rgba(255,255,255,0.45); text-align: center; padding: 24px;">
                  No contacts matched your current filters.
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
            <h3 class="wa-panel-title" style="font-size: 15px;">Recent Campaigns</h3>
            <p class="wa-panel-sub">Track message delivery and read receipts across past broadcasts.</p>
          </div>
          <button type="button" (click)="loadCampaigns()" class="wa-btn-secondary">Refresh</button>
        </div>

        <div style="overflow-x: auto;">
          <table class="wa-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Message</th>
                <th>Status</th>
                <th>Delivery Progress</th>
                <th>Date</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of campaigns(); track c.id) {
                <tr>
                  <td>
                    <div style="font-weight: 700; color: #ffffff;">{{ c.name }}</div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 2px;">
                      {{ formatAudienceLabel(c.audienceSource) }} · {{ c.totalRecipients }} contacts
                    </div>
                  </td>
                  <td style="font-size: 12px;">
                    {{ c.messageMode === 'template' && c.templateName ? formatTemplateTitle(c.templateName) : 'Custom Text' }}
                  </td>
                  <td>
                    <span
                      class="wa-badge"
                      [class.wa-badge-green]="c.status === 'completed'"
                      [class.wa-badge-amber]="c.status === 'running' || c.status === 'partial'"
                      [class.wa-badge-red]="c.status === 'failed'"
                      [class.wa-badge-muted]="c.status === 'draft'">
                      {{ formatCampaignStatus(c.status) }}
                    </span>
                  </td>
                  <td>
                    <div class="wa-progress-track">
                      <div class="wa-progress-fill" [style.width.%]="deliveryPercent(c)"></div>
                    </div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.68);">
                      {{ c.sentCount }}/{{ c.totalRecipients }} sent ·
                      <span style="color: #7dd3fc;">{{ c.deliveredCount }} delivered</span> ·
                      <span style="color: #6ee7b7;">{{ c.readCount }} read</span>
                      @if (c.failedCount > 0) {
                        · <span style="color: #fca5a5;">{{ c.failedCount }} failed</span>
                      }
                    </div>
                  </td>
                  <td style="font-size: 11.5px; color: rgba(255,255,255,0.55);">
                    {{ (c.launchedAt || c.createdAt) | date:'short' }}
                  </td>
                  <td style="text-align: right; white-space: nowrap;">
                    <div class="wa-flex-end">
                      <button type="button" (click)="openCampaignDetail(c.id)" class="wa-btn-secondary">
                        Report
                      </button>
                      @if (c.status === 'draft') {
                        <button type="button" (click)="launchOrRetry(c.id, false)" class="wa-btn-primary">
                          Send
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
                  <td colspan="6" style="padding: 36px; text-align: center; color: rgba(255,255,255,0.45);">
                    No bulk WhatsApp campaigns yet. Build your first broadcast above.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- CAMPAIGN RECIPIENTS REPORT MODAL -->
      @if (activeDetail(); as detail) {
        <div class="wa-modal-backdrop" (click)="activeDetail.set(null)">
          <div class="wa-modal-card" (click)="$event.stopPropagation()">
            <div class="wa-modal-head">
              <div>
                <h3 class="wa-panel-title">{{ detail.campaign.name }}</h3>
                <p class="wa-panel-sub">
                  {{ detail.recipients.length }} contacts · {{ detail.campaign.sentCount }} sent · {{ detail.campaign.failedCount }} failed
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
                      <div style="font-size: 11px; color: #fca5a5; margin-top: 4px;">{{ formatFriendlyError(r.errorMessage) }}</div>
                    }
                  </div>
                  <span
                    class="wa-badge"
                    [class.wa-badge-green]="r.status === 'sent' || r.status === 'delivered' || r.status === 'read'"
                    [class.wa-badge-red]="r.status === 'failed'"
                    [class.wa-badge-muted]="r.status === 'pending'">
                    {{ r.status | titlecase }}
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
    { id: 'students', label: 'Students', hint: 'Course applicants' },
    { id: 'inquiries', label: 'Inquiries', hint: 'Studio & OEM leads' },
    { id: 'all_crm', label: 'All Contacts', hint: 'Entire CRM' },
    { id: 'custom_numbers', label: 'Custom List', hint: 'Paste phones' },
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
  templateParamSpecs: TemplateVariableSpec[] = [];
  headerImageUrl = '';
  messageBody = '';

  approvedTemplates = computed(() =>
    (this.templates || []).filter((t) => t.status === 'APPROVED')
  );

  selectedTemplateHasImageHeader(): boolean {
    const tpl = this.templates.find((t) => t.name === this.selectedTemplateName);
    return hasTemplateImageHeader(tpl);
  }

  livePreview() {
    const sampleName = this.previewRecipients()[0]?.recipientName || 'Aarav Sharma';
    const sampleCourse = this.previewRecipients()[0]?.courseTitle || 'Transportation Design';
    if (this.messageMode === 'text') {
      return {
        headerImage: '',
        headerText: '',
        bodyText: (this.messageBody || 'Write your broadcast message on the left to preview it here...')
          .replace(/\{\{\s*name\s*\}\}/gi, sampleName)
          .replace(/\{\{\s*course\s*\}\}/gi, sampleCourse),
        footerText: '',
        buttons: [] as Array<{ type: string; text: string; url?: string }>,
      };
    }
    const tpl = this.templates.find((t) => t.name === this.selectedTemplateName);
    if (!tpl) {
      return {
        headerImage: '',
        headerText: '',
        bodyText: this.selectedTemplateName
          ? this.formatTemplateTitle(this.selectedTemplateName)
          : 'Select an approved template on the left to preview.',
        footerText: '',
        buttons: [] as Array<{ type: string; text: string; url?: string }>,
      };
    }
    return buildTemplatePreview(tpl, this.templateParams, {
      name: sampleName,
      course: sampleCourse,
      headerImageOverride: this.headerImageUrl,
    });
  }

  ngOnInit(): void {
    this.loadCourses();
    this.loadCampaigns();
    this.previewAudience();
  }

  readonly getInitials = getContactInitials;
  readonly formatTemplateTitle = formatTemplateTitle;
  readonly formatFriendlyError = formatWhatsAppErrorMessage;

  formatAudienceLabel(src: string): string {
    switch (src) {
      case 'students':
        return 'Students';
      case 'inquiries':
        return 'Inquiries';
      case 'all_crm':
        return 'All Contacts';
      case 'custom_numbers':
        return 'Custom List';
      default:
        return src;
    }
  }

  formatCampaignStatus(status: string): string {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'running':
        return 'Sending';
      case 'partial':
        return 'Partial';
      case 'failed':
        return 'Failed';
      default:
        return 'Draft';
    }
  }

  deliveryPercent(c: WhatsAppCampaignRecord): number {
    if (!c.totalRecipients) return 0;
    return Math.min(100, Math.round((c.sentCount / c.totalRecipients) * 100));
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
    if (!tpl) {
      this.headerImageUrl = '';
      this.templateParams = [];
      this.templateParamSpecs = [];
      return;
    }
    this.languageCode = tpl.language || 'en';
    this.headerImageUrl = hasTemplateImageHeader(tpl)
      ? getDefaultTemplateHeaderImage(tpl)
      : '';
    const bodyText = tpl.components?.find((c) => c.type === 'BODY')?.text || '';
    const specs = getTemplateBodyVariableSpecs(tpl);
    this.templateParamSpecs = specs;
    this.templateParams = specs.map((spec, i) =>
      i === 0 ? '{{name}}' : spec.example || '{{course}}'
    );
    this.messageBody = bodyText;
  }

  addTemplateParam(): void {
    this.templateParams = [...this.templateParams, ''];
  }

  removeTemplateParam(index: number): void {
    this.templateParams = this.templateParams.filter((_, i) => i !== index);
    this.templateParamSpecs = this.templateParamSpecs.filter((_, i) => i !== index);
  }

  appendToken(token: string): void {
    this.messageBody = `${this.messageBody}${this.messageBody ? ' ' : ''}${token}`;
  }

  submitCampaign(launchNow: boolean): void {
    this.bannerMessage.set('');
    if (!this.campaignName.trim()) {
      this.bannerError.set(true);
      this.bannerMessage.set('Please enter a campaign title.');
      return;
    }
    const tpl =
      this.messageMode === 'template'
        ? this.templates.find((t) => t.name === this.selectedTemplateName) || null
        : null;
    if (this.messageMode === 'template' && !this.selectedTemplateName) {
      this.bannerError.set(true);
      this.bannerMessage.set('Please select an approved template or switch to Custom Text.');
      return;
    }
    if (this.messageMode === 'template' && tpl && hasTemplateImageHeader(tpl) && !this.headerImageUrl.trim()) {
      this.bannerError.set(true);
      this.bannerMessage.set('Please provide a valid HTTPS Header Image URL for this template.');
      return;
    }
    if (this.messageMode === 'template' && this.templateParams.some((p) => !p.trim())) {
      this.bannerError.set(true);
      this.bannerMessage.set('Please fill in all dynamic template fields before launching.');
      return;
    }
    if (this.messageMode === 'text' && !this.messageBody.trim()) {
      this.bannerError.set(true);
      this.bannerMessage.set('Please write a message to send.');
      return;
    }

    const resolvedLanguage = tpl?.language || this.languageCode || 'en';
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
        languageCode: resolvedLanguage,
        templateParams: this.templateParams.map((p) => p.trim()),
        headerImageUrl:
          this.messageMode === 'template' && this.headerImageUrl.trim()
            ? this.headerImageUrl.trim()
            : undefined,
        messageBody: this.messageBody,
        launchNow,
      })
      .subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          this.bannerError.set(false);
          this.bannerMessage.set(res.message || 'Campaign saved.');
          this.campaignName = '';
          this.loadCampaigns();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.bannerError.set(true);
          this.bannerMessage.set(err?.error?.message || 'Could not create campaign.');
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
