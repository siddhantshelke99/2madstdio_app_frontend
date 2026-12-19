import { Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService, WhatsAppTemplateRecord } from '../../services/admin-api.service';
import {
  countTemplateVariables,
  formatBodyAsStructuredTemplate,
  formatTemplateStatusLabel,
  formatTemplateTitle,
  getDefaultTemplateHeaderImage,
  hasTemplateImageHeader,
} from './whatsapp-format.utils';

type TemplatePresetKey =
  | 'christmas'
  | 'newyear'
  | 'admission'
  | 'oem'
  | 'seat'
  | 'tour'
  | 'batch'
  | 'welcome';

@Component({
  selector: 'app-whatsapp-templates-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-grid-12">
      <!-- LEFT: CREATE TEMPLATE -->
      <div class="wa-col-5 wa-panel">
        <div class="wa-panel-header">
          <div>
            <h2 class="wa-panel-title">Create Message Template</h2>
            <p class="wa-panel-sub">
              Pre-approved structured templates let you initiate conversations and seasonal broadcasts anytime.
            </p>
          </div>
        </div>

        <div class="wa-field">
          <span class="wa-label">Starter Presets (Structured)</span>
          <div class="wa-chip-row" style="margin-top: 4px;">
            <button type="button" (click)="applyPreset('christmas')" class="wa-chip-btn">+ Christmas</button>
            <button type="button" (click)="applyPreset('newyear')" class="wa-chip-btn">+ New Year</button>
            <button type="button" (click)="applyPreset('admission')" class="wa-chip-btn">+ Admission</button>
            <button type="button" (click)="applyPreset('oem')" class="wa-chip-btn">+ OEM Inquiry</button>
            <button type="button" (click)="applyPreset('seat')" class="wa-chip-btn">+ Seat Hold</button>
            <button type="button" (click)="applyPreset('tour')" class="wa-chip-btn">+ Studio Tour</button>
            <button type="button" (click)="applyPreset('batch')" class="wa-chip-btn">+ New Batch</button>
            <button type="button" (click)="applyPreset('welcome')" class="wa-chip-btn">+ Welcome</button>
          </div>
        </div>

        @if (statusMsg()) {
          <div class="wa-alert" [class.wa-alert-success]="!statusErr()" [class.wa-alert-error]="statusErr()">
            {{ statusMsg() }}
          </div>
        }

        <div class="wa-field">
          <label class="wa-label">Template Name</label>
          <input type="text" [(ngModel)]="name" placeholder="e.g. nomads_christmas_greetings" class="wa-input wa-mono" />
        </div>

        <div class="wa-field-row">
          <div>
            <label class="wa-label">Category</label>
            <select [(ngModel)]="category" class="wa-select">
              <option value="UTILITY">Utility (Updates &amp; Alerts)</option>
              <option value="MARKETING">Marketing (Seasonal &amp; Promos)</option>
            </select>
          </div>
          <div>
            <label class="wa-label">Language</label>
            <select [(ngModel)]="language" class="wa-select">
              <option value="en">English (en)</option>
              <option value="en_US">English US (en_US)</option>
              <option value="hi">Hindi (hi)</option>
            </select>
          </div>
        </div>

        <div class="wa-field">
          <label class="wa-label">Header Format</label>
          <div class="wa-chip-row" style="margin-top: 4px;">
            <button
              type="button"
              (click)="headerType = 'TEXT'"
              class="wa-chip-btn"
              [class.is-active]="headerType === 'TEXT'">
              Text Header
            </button>
            <button
              type="button"
              (click)="headerType = 'IMAGE'"
              class="wa-chip-btn"
              [class.is-active]="headerType === 'IMAGE'">
              Image Banner
            </button>
            <button
              type="button"
              (click)="headerType = 'NONE'"
              class="wa-chip-btn"
              [class.is-active]="headerType === 'NONE'">
              No Header
            </button>
          </div>
        </div>

        @if (headerType === 'TEXT') {
          <div class="wa-field">
            <label class="wa-label">Header Text (Optional)</label>
            <input type="text" [(ngModel)]="headerText" placeholder="2NOMADS Studio & Academy" class="wa-input" />
          </div>
        } @else if (headerType === 'IMAGE') {
          <div class="wa-subbox wa-stack-sm">
            <label class="wa-label" style="margin: 0;">Banner Image Preview</label>
            @if (headerImageUrl) {
              <img
                [src]="headerImageUrl"
                alt="Template header banner preview"
                style="width: 100%; max-height: 150px; object-fit: cover; border-radius: 8px; border: 1px solid var(--adm-border-strong);" />
            }
            <input
              type="text"
              [(ngModel)]="headerImageUrl"
              placeholder="/images/whatsapp/2nomad_crismistmas.png"
              class="wa-input wa-mono" />
            <div class="wa-alert wa-alert-info" style="margin: 0; font-size: 11.5px;">
              Meta requires Image-header templates to be submitted with a media upload inside
              <a
                href="https://business.facebook.com/wa/manage/message-templates/"
                target="_blank"
                rel="noopener"
                style="color: inherit; font-weight: 700; text-decoration: underline;">
                Meta WhatsApp Manager ↗
              </a>
              — or switch Header Format to <strong>Text</strong> to submit directly here.
            </div>
          </div>
        }

        <div class="wa-field">
          <div class="wa-flex-between" style="margin-bottom: 6px;">
            <label class="wa-label" style="margin: 0;">
              Message Body (<span ngNonBindable>{{1}}, {{2}}</span> for dynamic values)
            </label>
            <button
              type="button"
              (click)="formatBodyStructure()"
              class="wa-chip-btn"
              style="padding: 3px 9px; font-size: 11px;">
              Format Structure
            </button>
          </div>
          <textarea
            rows="6"
            [(ngModel)]="bodyText"
            [placeholder]="'Hello {{1}},\n\nThank you for contacting *2NOMADS Studio*...\n\n• Detail 1\n• Detail 2'"
            class="wa-textarea"></textarea>
        </div>

        <div class="wa-field">
          <label class="wa-label">Sample Values for Dynamic Fields (comma-separated)</label>
          <input type="text" [(ngModel)]="bodyExamplesText" placeholder="Aarav, Transportation Design" class="wa-input" />
        </div>

        <div class="wa-field">
          <label class="wa-label">Footer Note (Optional)</label>
          <input type="text" [(ngModel)]="footerText" placeholder="2NOMADS Studio & Academy · Pune" class="wa-input" />
        </div>

        <div class="wa-field-row">
          <div>
            <label class="wa-label">Button Label (Optional)</label>
            <input type="text" [(ngModel)]="buttonText" placeholder="Visit Website" class="wa-input" />
          </div>
          <div>
            <label class="wa-label">Button Link (Optional)</label>
            <input type="url" [(ngModel)]="buttonUrl" placeholder="https://2nomadstudio.com" class="wa-input" />
          </div>
        </div>

        <button
          type="button"
          [disabled]="isSubmitting() || headerType === 'IMAGE'"
          (click)="submitTemplate()"
          class="wa-btn-primary wa-btn-full">
          {{
            headerType === 'IMAGE'
              ? 'Submit Image Templates via Meta WhatsApp Manager'
              : isSubmitting()
                ? 'Submitting...'
                : 'Submit for Approval'
          }}
        </button>
      </div>

      <!-- RIGHT: SAVED TEMPLATES GALLERY -->
      <div class="wa-col-7 wa-panel">
        <div class="wa-panel-header">
          <div>
            <h3 class="wa-panel-title">Message Templates</h3>
            <p class="wa-panel-sub">Approved templates are ready to use in Inbox, Quick Send, and Campaigns.</p>
          </div>
          <button type="button" (click)="syncRequested.emit()" class="wa-btn-secondary">Sync Status</button>
        </div>

        <div class="wa-chip-row" style="margin: 0 0 14px;">
          @for (f of filters; track f.id) {
            <button
              type="button"
              (click)="statusFilter.set(f.id)"
              class="wa-chip-btn"
              [class.is-active]="statusFilter() === f.id">
              {{ f.label }}
            </button>
          }
        </div>

        <div class="wa-stack-sm" style="max-height: 760px; overflow-y: auto;">
          @for (tpl of filteredTemplates(); track tpl.id) {
            <div class="wa-subbox wa-stack-sm" style="margin: 0;">
              <div class="wa-flex-between" style="flex-wrap: wrap;">
                <div>
                  <div class="wa-flex-row" style="flex-wrap: wrap; gap: 6px;">
                    <span style="font-size: 13.5px; font-weight: 700; color: var(--adm-text-strong);">
                      {{ formatTemplateTitle(tpl.name) }}
                    </span>
                    @if (hasImageHeader(tpl)) {
                      <span class="wa-badge wa-badge-blue" style="font-size: 9.5px; padding: 1px 6px;">Image Header</span>
                    }
                  </div>
                  <div style="font-size: 11px; color: var(--adm-text-muted); margin-top: 2px;">
                    <span class="wa-mono">{{ tpl.name }}</span> · {{ tpl.category | titlecase }} · {{ tpl.language }}
                  </div>
                </div>

                <div class="wa-flex-row">
                  <span
                    class="wa-badge"
                    [class.wa-badge-green]="tpl.status === 'APPROVED'"
                    [class.wa-badge-amber]="tpl.status === 'PENDING'"
                    [class.wa-badge-red]="tpl.status === 'REJECTED'">
                    {{ formatStatusLabel(tpl.status) }}
                  </span>

                  <button type="button" (click)="loadTemplateIntoEditor(tpl)" class="wa-btn-secondary" style="padding: 6px 10px; font-size: 11px;">
                    Load
                  </button>

                  @if (confirmDeleteName() === tpl.name) {
                    <button type="button" (click)="deleteTemplate(tpl.name)" class="wa-btn-danger">Confirm Delete</button>
                    <button type="button" (click)="confirmDeleteName.set(null)" class="wa-btn-secondary">Cancel</button>
                  } @else {
                    <button type="button" (click)="confirmDeleteName.set(tpl.name)" class="wa-btn-danger">Delete</button>
                  }
                </div>
              </div>

              <!-- WHATSAPP BUBBLE PREVIEW -->
              <div style="background: #0b141a; border: 1px solid var(--adm-border-strong); border-radius: 10px; overflow: hidden;">
                @if (getHeaderImage(tpl); as imgUrl) {
                  <img
                    [src]="imgUrl"
                    [alt]="tpl.name + ' banner'"
                    style="width: 100%; max-height: 170px; object-fit: cover; display: block; border-bottom: 1px solid rgba(255,255,255,0.07);" />
                }
                <div style="padding: 12px 14px;">
                  @for (c of tpl.components; track $index) {
                    @if (c.type === 'HEADER' && c.text) {
                      <div style="font-size: 12.5px; font-weight: 700; color: #ffffff; margin-bottom: 6px;">
                        {{ c.text }}
                      </div>
                    } @else if (c.type === 'BODY' && c.text) {
                      <div style="font-size: 12.5px; color: rgba(255,255,255,0.88); white-space: pre-wrap; line-height: 1.55;">
                        {{ c.text }}
                      </div>
                    } @else if (c.type === 'FOOTER' && c.text) {
                      <div style="font-size: 11px; color: rgba(255,255,255,0.45); margin-top: 8px;">
                        {{ c.text }}
                      </div>
                    } @else if (c.type === 'BUTTONS' && c.buttons?.length) {
                      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.08);">
                        @for (btn of c.buttons; track $index) {
                          <span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 6px; background: rgba(56,189,248,0.12); border: 1px solid rgba(56,189,248,0.28); color: #7dd3fc; font-size: 11px; font-weight: 600;">
                            {{ btn.type === 'URL' ? '↗ ' : '↩ ' }}{{ btn.text }}
                          </span>
                        }
                      </div>
                    }
                  }
                </div>
              </div>

              @if (tpl.rejected_reason && tpl.rejected_reason !== 'NONE') {
                <div style="font-size: 11.5px; color: var(--adm-red-text);">
                  Feedback: {{ tpl.rejected_reason }}
                </div>
              }
            </div>
          } @empty {
            <div style="padding: 48px 16px; text-align: center; font-size: 12.5px; color: var(--adm-text-muted);">
              No templates match this filter yet.
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class WhatsAppTemplatesTabComponent {
  private adminApi = inject(AdminApiService);

  @Input() set templates(val: WhatsAppTemplateRecord[]) {
    this.templatesSignal.set(val || []);
  }
  get templates(): WhatsAppTemplateRecord[] {
    return this.templatesSignal();
  }
  private templatesSignal = signal<WhatsAppTemplateRecord[]>([]);

  @Output() syncRequested = new EventEmitter<void>();

  filters: Array<{ id: 'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'; label: string }> = [
    { id: 'ALL', label: 'All' },
    { id: 'APPROVED', label: 'Approved' },
    { id: 'PENDING', label: 'In Review' },
    { id: 'REJECTED', label: 'Rejected' },
  ];

  statusFilter = signal<'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'>('ALL');
  confirmDeleteName = signal<string | null>(null);

  filteredTemplates = computed(() => {
    const f = this.statusFilter();
    const list = this.templatesSignal();
    if (f === 'ALL') return list;
    return list.filter((t) => t.status === f);
  });

  name = '';
  category: 'UTILITY' | 'MARKETING' = 'UTILITY';
  language = 'en';
  headerType: 'NONE' | 'TEXT' | 'IMAGE' = 'TEXT';
  headerText = '';
  headerImageUrl = '';
  bodyText = '';
  bodyExamplesText = '';
  footerText = '';
  buttonText = '';
  buttonUrl = '';

  isSubmitting = signal(false);
  statusMsg = signal('');
  statusErr = signal(false);

  readonly formatTemplateTitle = formatTemplateTitle;
  readonly formatStatusLabel = formatTemplateStatusLabel;
  readonly hasImageHeader = hasTemplateImageHeader;
  readonly getHeaderImage = getDefaultTemplateHeaderImage;

  applyPreset(kind: TemplatePresetKey): void {
    this.statusMsg.set('');
    if (kind === 'christmas') {
      this.name = 'nomads_christmas_greetings';
      this.category = 'MARKETING';
      this.language = 'en';
      this.headerType = 'IMAGE';
      this.headerText = '';
      this.headerImageUrl = '/images/whatsapp/2nomad_crismistmas.png';
      this.bodyText =
        '🎄 *Merry Christmas, {{1}}!*\n\nWishing you a joyful holiday season filled with bold ideas, creativity, and craftsmanship from the *2NOMADS Transportation Design Studio & Academy* team.\n\n✨ *Craft & Design at 2NOMADS:*\n• 1:1 & Scale Automotive Clay Modeling\n• Blue-Light 3D Scanning & Class-A CAD\n• Hands-On Transportation Design Masterclasses\n\nThank you for being part of our design community. Have a wonderful Christmas! 🎅🚗';
      this.bodyExamplesText = 'Aarav';
      this.footerText = '2NOMADS Studio & Academy · Pune';
      this.buttonText = 'Explore 2NOMADS';
      this.buttonUrl = 'https://2nomadstudio.com';
    } else if (kind === 'newyear') {
      this.name = 'nomads_new_year_greetings';
      this.category = 'MARKETING';
      this.language = 'en';
      this.headerType = 'IMAGE';
      this.headerText = '';
      this.headerImageUrl = '/images/whatsapp/2nomad_newyear.png';
      this.bodyText =
        '🎆 *Happy New Year, {{1}}!*\n\nHere is to a bold new year of groundbreaking mobility concepts, precision clay sculpting, and hands-on design mastery.\n\n🚀 *What’s Ahead at 2NOMADS:*\n• New Academy Cohorts & Live Masterclasses\n• End-to-End OEM Clay & Prototype Engineering\n• Turnkey Design Studio Setups\n\nWishing you creativity, success, and momentum in the year ahead — from *2NOMADS Studio & Academy*, Pune. ✨';
      this.bodyExamplesText = 'Aarav';
      this.footerText = '2NOMADS Studio & Academy · Pune';
      this.buttonText = 'Visit 2NOMADS';
      this.buttonUrl = 'https://2nomadstudio.com';
    } else if (kind === 'admission') {
      this.name = 'nomads_admission_confirmed';
      this.category = 'UTILITY';
      this.language = 'en';
      this.headerType = 'TEXT';
      this.headerText = '2NOMADS Academy Admissions';
      this.headerImageUrl = '';
      this.bodyText =
        'Hello {{1}},\n\nThank you for applying to *2NOMADS Academy, Pune*.\n\n✅ *Application Summary:*\n• Course: {{2}}\n• Duration: {{3}}\n• Status: Application Received\n\nOur senior design mentors will contact you shortly to schedule your portfolio review and studio orientation.';
      this.bodyExamplesText = 'Aarav, Transportation Design, 12 Weeks';
      this.footerText = '2NOMADS Studio & Academy · Pune';
      this.buttonText = '';
      this.buttonUrl = '';
    } else if (kind === 'oem') {
      this.name = 'nomads_oem_inquiry_reply';
      this.category = 'UTILITY';
      this.language = 'en';
      this.headerType = 'TEXT';
      this.headerText = '2NOMADS Design Studio';
      this.headerImageUrl = '';
      this.bodyText =
        'Hello {{1}},\n\nThank you for contacting *2NOMADS Design Studio* regarding *{{2}}*.\n\n📋 *Inquiry Status:*\n• Brief reviewed by our clay modeling & prototyping leads\n• Ready for a 15-minute technical scoping call\n\nPlease reply with your preferred date and time slot so we can confirm your call.';
      this.bodyExamplesText = 'Rohan, EV Scooter Clay Model';
      this.footerText = '2NOMADS Studio · Pune';
      this.buttonText = '';
      this.buttonUrl = '';
    } else if (kind === 'seat') {
      this.name = 'nomads_seat_lock_reminder';
      this.category = 'UTILITY';
      this.language = 'en';
      this.headerType = 'TEXT';
      this.headerText = 'Seat Reservation Update';
      this.headerImageUrl = '';
      this.bodyText =
        'Hello {{1}},\n\nYour seat reservation at *2NOMADS Academy* is currently on hold.\n\n🎓 *Reservation Details:*\n• Program: {{2}}\n• Status: Seat on Hold\n\nReply to this message if you would like the tuition breakdown or installment schedule.';
      this.bodyExamplesText = 'Aarav, Transportation Design';
      this.footerText = '2NOMADS Admissions Desk';
      this.buttonText = '';
      this.buttonUrl = '';
    } else if (kind === 'tour') {
      this.name = 'nomads_studio_tour_invite';
      this.category = 'MARKETING';
      this.language = 'en';
      this.headerType = 'TEXT';
      this.headerText = '2NOMADS Studio Walkthrough';
      this.headerImageUrl = '';
      this.bodyText =
        'Hello {{1}},\n\nYou are invited to visit the *2NOMADS Studio & Prototyping Bay* in Pune.\n\n🏎️ *Studio Walkthrough Highlights:*\n• Live 1:1 scale clay sculpting & studio tour\n• Featured Cohort: {{2}}\n• Location: Bhosari MIDC, Pune\n\nReply with your preferred *Saturday* or *Sunday* time slot to confirm your visit.';
      this.bodyExamplesText = 'Aarav, Season 01 Masterclass';
      this.footerText = 'Bhosari MIDC, Pune · +91 73859 33321';
      this.buttonText = '';
      this.buttonUrl = '';
    } else if (kind === 'batch') {
      this.name = 'nomads_batch_campaign';
      this.category = 'MARKETING';
      this.language = 'en';
      this.headerType = 'TEXT';
      this.headerText = '2NOMADS New Cohort';
      this.headerImageUrl = '';
      this.bodyText =
        'Hello {{1}},\n\nRegistrations are now open at *2NOMADS Transportation Design Academy, Pune*.\n\n🎨 *Batch Highlights:*\n• Program: {{2}}\n• Format: Hands-on Studio & Clay Bench Training\n• Availability: Limited bench seats this season\n\nTap *Enroll Now* below or reply here to reserve your spot.';
      this.bodyExamplesText = 'Designer, Master Classes Season 01';
      this.footerText = 'Reply STOP to opt out';
      this.buttonText = 'Enroll Now';
      this.buttonUrl = 'https://2nomadstudio.com/register';
    } else {
      this.name = 'nomads_studio_welcome';
      this.category = 'MARKETING';
      this.language = 'en';
      this.headerType = 'NONE';
      this.headerText = '';
      this.headerImageUrl = '';
      this.bodyText =
        'Hello {{1}},\n\nWelcome to *2NOMADS Transportation Design Studio & Academy*, Pune!\n\n👋 *How We Can Help:*\n• Topic: {{2}}\n• Desk: Senior Design & Admissions Team\n\nReply to this message with your questions or preferred callback time and we will assist you right away.';
      this.bodyExamplesText = 'Aarav, Transportation Design';
      this.footerText = '2NOMADS Studio & Academy · Pune';
      this.buttonText = '';
      this.buttonUrl = '';
    }
  }

  formatBodyStructure(): void {
    this.bodyText = formatBodyAsStructuredTemplate(this.bodyText);
  }

  loadTemplateIntoEditor(tpl: WhatsAppTemplateRecord): void {
    this.statusMsg.set('');
    this.name = tpl.name;
    this.category = tpl.category === 'MARKETING' ? 'MARKETING' : 'UTILITY';
    this.language = tpl.language || 'en';

    const headerComp = tpl.components?.find((c) => c.type === 'HEADER');
    const bodyComp = tpl.components?.find((c) => c.type === 'BODY');
    const footerComp = tpl.components?.find((c) => c.type === 'FOOTER');
    const buttonComp = tpl.components?.find((c) => c.type === 'BUTTONS');

    if (headerComp?.format === 'IMAGE') {
      this.headerType = 'IMAGE';
      this.headerText = '';
      this.headerImageUrl = getDefaultTemplateHeaderImage(tpl);
    } else if (headerComp?.text) {
      this.headerType = 'TEXT';
      this.headerText = headerComp.text;
      this.headerImageUrl = '';
    } else {
      this.headerType = 'NONE';
      this.headerText = '';
      this.headerImageUrl = '';
    }

    this.bodyText = bodyComp?.text || '';
    const sampleArr = bodyComp?.example?.['body_text']?.[0];
    const namedSampleArr = bodyComp?.example?.['body_text_named_params'];
    if (Array.isArray(sampleArr)) {
      this.bodyExamplesText = sampleArr.join(', ');
    } else if (Array.isArray(namedSampleArr)) {
      this.bodyExamplesText = namedSampleArr
        .map((item: any) => item?.example || '')
        .filter(Boolean)
        .join(', ');
    } else {
      this.bodyExamplesText = '';
    }
    this.footerText = footerComp?.text || '';
    const firstBtn = buttonComp?.buttons?.[0];
    this.buttonText = firstBtn?.text || '';
    this.buttonUrl = firstBtn?.url || '';
  }

  submitTemplate(): void {
    this.statusMsg.set('');
    if (this.headerType === 'IMAGE') {
      this.statusErr.set(true);
      this.statusMsg.set(
        'Please submit Image-header templates directly in Meta WhatsApp Manager, or switch Header Format to Text.'
      );
      return;
    }

    if (!this.name.trim() || !this.bodyText.trim()) {
      this.statusErr.set(true);
      this.statusMsg.set('Template name and message body are required.');
      return;
    }

    const examples = this.bodyExamplesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const expectedVars = countTemplateVariables([{ type: 'BODY', text: this.bodyText }]);
    if (expectedVars > 0 && examples.length < expectedVars) {
      this.statusErr.set(true);
      this.statusMsg.set(
        `Your message body has ${expectedVars} dynamic field(s) — please enter ${expectedVars} comma-separated sample value(s) so Meta can review it.`
      );
      return;
    }

    this.isSubmitting.set(true);
    this.adminApi
      .createWhatsAppTemplate({
        name: this.name.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'),
        category: this.category,
        language: this.language.trim() || 'en',
        headerText: this.headerType === 'TEXT' ? this.headerText.trim() || undefined : undefined,
        bodyText: this.bodyText.trim(),
        bodyExamples: examples.length > 0 ? examples : undefined,
        footerText: this.footerText.trim() || undefined,
        buttonText: this.buttonText.trim() || undefined,
        buttonUrl: this.buttonUrl.trim() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          this.statusErr.set(false);
          this.statusMsg.set(res.message || 'Template submitted for review.');
          this.syncRequested.emit();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.statusErr.set(true);
          this.statusMsg.set(err?.error?.message || 'Template submission failed.');
        },
      });
  }

  deleteTemplate(name: string): void {
    this.confirmDeleteName.set(null);
    this.adminApi.deleteWhatsAppTemplate(name).subscribe({
      next: () => {
        this.statusErr.set(false);
        this.statusMsg.set(`Template "${this.formatTemplateTitle(name)}" deleted.`);
        this.syncRequested.emit();
      },
      error: (err) => {
        this.statusErr.set(true);
        this.statusMsg.set(err?.error?.message || 'Failed to delete template.');
      },
    });
  }
}
