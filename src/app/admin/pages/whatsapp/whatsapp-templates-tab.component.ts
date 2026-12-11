import { Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService, WhatsAppTemplateRecord } from '../../services/admin-api.service';
import { formatTemplateStatusLabel, formatTemplateTitle } from './whatsapp-format.utils';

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
              Pre-approved templates let you initiate new conversations and bulk campaigns anytime.
            </p>
          </div>
        </div>

        <div class="wa-field">
          <span class="wa-label">Starter Presets</span>
          <div class="wa-chip-row" style="margin-top: 4px;">
            <button type="button" (click)="applyPreset('welcome')" class="wa-chip-btn">+ Course Welcome</button>
            <button type="button" (click)="applyPreset('studio')" class="wa-chip-btn">+ Studio Follow-Up</button>
            <button type="button" (click)="applyPreset('promo')" class="wa-chip-btn">+ Batch Announcement</button>
          </div>
        </div>

        @if (statusMsg()) {
          <div class="wa-alert" [class.wa-alert-success]="!statusErr()" [class.wa-alert-error]="statusErr()">
            {{ statusMsg() }}
          </div>
        }

        <div class="wa-field">
          <label class="wa-label">Template Name</label>
          <input type="text" [(ngModel)]="name" placeholder="e.g. nomads_course_welcome" class="wa-input wa-mono" />
        </div>

        <div class="wa-field-row">
          <div>
            <label class="wa-label">Category</label>
            <select [(ngModel)]="category" class="wa-select">
              <option value="UTILITY">Utility (Updates &amp; Alerts)</option>
              <option value="MARKETING">Marketing (Promotions)</option>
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
          <label class="wa-label">Header (Optional)</label>
          <input type="text" [(ngModel)]="headerText" placeholder="2NOMADS Studio & Academy" class="wa-input" />
        </div>

        <div class="wa-field">
          <label class="wa-label">
            Message Body (use <span ngNonBindable>{{1}}, {{2}}</span> for dynamic values)
          </label>
          <textarea
            rows="4"
            [(ngModel)]="bodyText"
            [placeholder]="'Hello {{1}}, thank you for contacting 2NOMADS Studio...'"
            class="wa-textarea"></textarea>
        </div>

        <div class="wa-field">
          <label class="wa-label">Sample Values for Dynamic Fields (comma-separated)</label>
          <input type="text" [(ngModel)]="bodyExamplesText" placeholder="Aarav, Transportation Design" class="wa-input" />
        </div>

        <div class="wa-field">
          <label class="wa-label">Footer Note (Optional)</label>
          <input type="text" [(ngModel)]="footerText" placeholder="2NOMADS Studio · Pune" class="wa-input" />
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
          [disabled]="isSubmitting()"
          (click)="submitTemplate()"
          class="wa-btn-primary wa-btn-full">
          {{ isSubmitting() ? 'Submitting...' : 'Submit for Approval' }}
        </button>
      </div>

      <!-- RIGHT: SAVED TEMPLATES GALLERY -->
      <div class="wa-col-7 wa-panel">
        <div class="wa-panel-header">
          <div>
            <h3 class="wa-panel-title">Message Templates</h3>
            <p class="wa-panel-sub">Approved templates are ready to use in Inbox and Campaigns.</p>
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

        <div class="wa-stack-sm" style="max-height: 620px; overflow-y: auto;">
          @for (tpl of filteredTemplates(); track tpl.id) {
            <div class="wa-subbox wa-stack-sm" style="margin: 0;">
              <div class="wa-flex-between" style="flex-wrap: wrap;">
                <div>
                  <div style="font-size: 13.5px; font-weight: 700; color: #ffffff;">
                    {{ formatTemplateTitle(tpl.name) }}
                  </div>
                  <div style="font-size: 11px; color: rgba(255,255,255,0.48); margin-top: 2px;">
                    {{ tpl.category | titlecase }} · {{ tpl.language }}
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

                  @if (confirmDeleteName() === tpl.name) {
                    <button type="button" (click)="deleteTemplate(tpl.name)" class="wa-btn-danger">Confirm Delete</button>
                    <button type="button" (click)="confirmDeleteName.set(null)" class="wa-btn-secondary">Cancel</button>
                  } @else {
                    <button type="button" (click)="confirmDeleteName.set(tpl.name)" class="wa-btn-danger">Delete</button>
                  }
                </div>
              </div>

              <!-- WHATSAPP BUBBLE PREVIEW -->
              <div style="background: #0b141a; border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 12px 14px;">
                @for (c of tpl.components; track $index) {
                  @if (c.type === 'HEADER' && c.text) {
                    <div style="font-size: 12.5px; font-weight: 700; color: #ffffff; margin-bottom: 5px;">
                      {{ c.text }}
                    </div>
                  } @else if (c.type === 'BODY' && c.text) {
                    <div style="font-size: 12.5px; color: rgba(255,255,255,0.86); white-space: pre-wrap; line-height: 1.5;">
                      {{ c.text }}
                    </div>
                  } @else if (c.type === 'FOOTER' && c.text) {
                    <div style="font-size: 11px; color: rgba(255,255,255,0.45); margin-top: 6px;">
                      {{ c.text }}
                    </div>
                  }
                }
              </div>

              @if (tpl.rejected_reason && tpl.rejected_reason !== 'NONE') {
                <div style="font-size: 11.5px; color: #fca5a5;">
                  Feedback: {{ tpl.rejected_reason }}
                </div>
              }
            </div>
          } @empty {
            <div style="padding: 48px 16px; text-align: center; font-size: 12.5px; color: rgba(255,255,255,0.45);">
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
  headerText = '';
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

  applyPreset(kind: 'welcome' | 'studio' | 'promo'): void {
    if (kind === 'welcome') {
      this.name = 'nomads_course_welcome';
      this.category = 'UTILITY';
      this.language = 'en';
      this.headerText = '2NOMADS Academy Admissions';
      this.bodyText =
        'Hello {{1}}, thank you for applying to {{2}} at 2NOMADS Transportation Design Academy, Pune. Our senior design mentor will contact you shortly for orientation.';
      this.bodyExamplesText = 'Aarav, Transportation Design';
      this.footerText = '2NOMADS Studio & Academy · Pune';
      this.buttonText = 'View Courses';
      this.buttonUrl = 'https://2nomadstudio.com/register';
    } else if (kind === 'studio') {
      this.name = 'nomads_studio_followup';
      this.category = 'UTILITY';
      this.language = 'en';
      this.headerText = '2NOMADS Design Studio';
      this.bodyText =
        'Hello {{1}}, we have reviewed your studio inquiry regarding {{2}} and would love to schedule a brief design & engineering discussion.';
      this.bodyExamplesText = 'Rohan, EV Scooter Clay Model';
      this.footerText = 'Bhosari MIDC, Pune';
      this.buttonText = 'Studio Details';
      this.buttonUrl = 'https://2nomadstudio.com/studio';
    } else {
      this.name = 'nomads_batch_announcement';
      this.category = 'MARKETING';
      this.language = 'en';
      this.headerText = 'New Studio Cohort Open';
      this.bodyText =
        'Hi {{1}}, registrations are now open for the upcoming {{2}} cohort at 2NOMADS Design Academy, Pune. Limited studio bay seats available!';
      this.bodyExamplesText = 'Siddharth, Master Classes Season 01';
      this.footerText = 'Reply STOP to opt out';
      this.buttonText = 'Enroll Now';
      this.buttonUrl = 'https://2nomadstudio.com/register';
    }
  }

  submitTemplate(): void {
    this.statusMsg.set('');
    if (!this.name.trim() || !this.bodyText.trim()) {
      this.statusErr.set(true);
      this.statusMsg.set('Template name and message body are required.');
      return;
    }

    const examples = this.bodyExamplesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    this.isSubmitting.set(true);
    this.adminApi
      .createWhatsAppTemplate({
        name: this.name.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'),
        category: this.category,
        language: this.language.trim() || 'en',
        headerText: this.headerText.trim() || undefined,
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
