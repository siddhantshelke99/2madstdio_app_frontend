import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService, WhatsAppTemplateRecord } from '../../services/admin-api.service';

@Component({
  selector: 'app-whatsapp-templates-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-grid-12">
      <!-- LEFT: CREATE & SUBMIT TEMPLATE TO META -->
      <div class="wa-col-5 wa-panel">
        <div class="wa-panel-header">
          <div>
            <h2 class="wa-panel-title">Submit New Meta Template</h2>
            <p class="wa-panel-sub">
              Approved templates are required by Meta for bulk campaigns and outreach outside the 24h window.
            </p>
          </div>
        </div>

        <div class="wa-field">
          <span class="wa-label">Quick 2NOMADS Starter Presets</span>
          <div class="wa-chip-row" style="margin-top: 4px;">
            <button type="button" (click)="applyPreset('welcome')" class="wa-chip-btn">+ Course Welcome (Utility)</button>
            <button type="button" (click)="applyPreset('studio')" class="wa-chip-btn">+ Studio Follow-Up (Utility)</button>
            <button type="button" (click)="applyPreset('promo')" class="wa-chip-btn">+ Batch Announcement (Marketing)</button>
          </div>
        </div>

        @if (statusMsg()) {
          <div class="wa-alert" [class.wa-alert-success]="!statusErr()" [class.wa-alert-error]="statusErr()">
            {{ statusMsg() }}
          </div>
        }

        <div class="wa-field">
          <label class="wa-label">Template Name (lowercase &amp; underscores)</label>
          <input type="text" [(ngModel)]="name" placeholder="e.g. nomads_course_welcome" class="wa-input wa-mono" />
        </div>

        <div class="wa-field-row">
          <div>
            <label class="wa-label">Category</label>
            <select [(ngModel)]="category" class="wa-select">
              <option value="UTILITY">UTILITY</option>
              <option value="MARKETING">MARKETING</option>
            </select>
          </div>
          <div>
            <label class="wa-label">Language</label>
            <input type="text" [(ngModel)]="language" placeholder="en" class="wa-input wa-mono" />
          </div>
        </div>

        <div class="wa-field">
          <label class="wa-label">Header Text (Optional)</label>
          <input type="text" [(ngModel)]="headerText" placeholder="2NOMADS Studio & Academy" class="wa-input" />
        </div>

        <div class="wa-field">
          <label class="wa-label">
            Body Text (Use <span ngNonBindable>{{1}}, {{2}}</span> in the middle — Meta blocks variables at the very start or end)
          </label>
          <textarea
            rows="4"
            [(ngModel)]="bodyText"
            [placeholder]="'Hello {{1}}, thank you for contacting 2NOMADS...'"
            class="wa-textarea"></textarea>
        </div>

        <div class="wa-field">
          <label class="wa-label">
            Sample Variable Values (comma-separated, required if using <span ngNonBindable>{{1}}</span>...)
          </label>
          <input type="text" [(ngModel)]="bodyExamplesText" placeholder="Aarav, Transportation Design" class="wa-input" />
        </div>

        <div class="wa-field">
          <label class="wa-label">Footer Text (Optional)</label>
          <input type="text" [(ngModel)]="footerText" placeholder="Bhosari MIDC, Pune" class="wa-input" />
        </div>

        <div class="wa-field-row">
          <div>
            <label class="wa-label">CTA Button Text (Optional)</label>
            <input type="text" [(ngModel)]="buttonText" placeholder="Visit Website" class="wa-input" />
          </div>
          <div>
            <label class="wa-label">Button URL (Optional)</label>
            <input type="url" [(ngModel)]="buttonUrl" placeholder="https://2nomadstudio.com" class="wa-input" />
          </div>
        </div>

        <button
          type="button"
          [disabled]="isSubmitting()"
          (click)="submitTemplate()"
          class="wa-btn-primary wa-btn-full">
          {{ isSubmitting() ? 'Submitting to Meta...' : 'Submit Template to Meta for Review' }}
        </button>
      </div>

      <!-- RIGHT: SYNCED META TEMPLATES -->
      <div class="wa-col-7 wa-panel">
        <div class="wa-panel-header">
          <div>
            <h3 class="wa-panel-title">Meta Business Templates</h3>
            <p class="wa-panel-sub">Synced live from WhatsApp Business Account.</p>
          </div>
          <button type="button" (click)="syncRequested.emit()" class="wa-btn-secondary">Sync from Meta</button>
        </div>

        <div class="wa-stack-sm" style="max-height: 620px; overflow-y: auto;">
          @for (tpl of templates; track tpl.id) {
            <div class="wa-subbox wa-stack-sm" style="margin: 0;">
              <div class="wa-flex-between" style="flex-wrap: wrap;">
                <div class="wa-flex-row">
                  <span class="wa-mono" style="font-size: 12.5px; font-weight: 700; color: #ffffff;">{{ tpl.name }}</span>
                  <span class="wa-badge wa-badge-muted">{{ tpl.category }} · {{ tpl.language }}</span>
                </div>
                <div class="wa-flex-row">
                  <span
                    class="wa-badge"
                    [class.wa-badge-green]="tpl.status === 'APPROVED'"
                    [class.wa-badge-amber]="tpl.status === 'PENDING'"
                    [class.wa-badge-red]="tpl.status === 'REJECTED'">
                    {{ tpl.status }}
                  </span>
                  <button type="button" (click)="deleteTemplate(tpl.name)" class="wa-btn-danger">Delete</button>
                </div>
              </div>

              @for (c of tpl.components; track $index) {
                @if (c.text) {
                  <div style="font-size: 12px; color: rgba(255,255,255,0.82); white-space: pre-wrap; background: #0a0b10; padding: 10px 12px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.06);">
                    <span class="wa-mono" style="font-size: 9.5px; color: rgba(255,255,255,0.45); text-transform: uppercase; margin-right: 6px;">{{ c.type }}:</span>{{ c.text }}
                  </div>
                }
              }

              @if (tpl.rejected_reason && tpl.rejected_reason !== 'NONE') {
                <div style="font-size: 11.5px; color: #f87171;">Meta Rejection Reason: {{ tpl.rejected_reason }}</div>
              }
            </div>
          } @empty {
            <div style="padding: 48px 16px; text-align: center; font-size: 12px; color: rgba(255,255,255,0.45); font-style: italic;">
              No templates found on Meta WABA yet. Use a starter preset on the left to submit your first template!
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class WhatsAppTemplatesTabComponent {
  private adminApi = inject(AdminApiService);

  @Input() templates: WhatsAppTemplateRecord[] = [];
  @Output() syncRequested = new EventEmitter<void>();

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
      this.statusMsg.set('Template name and body text are required.');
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
          this.statusMsg.set(res.message || 'Template submitted to Meta for review.');
          this.syncRequested.emit();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.statusErr.set(true);
          this.statusMsg.set(err?.error?.message || 'Meta rejected template submission.');
        },
      });
  }

  deleteTemplate(name: string): void {
    this.adminApi.deleteWhatsAppTemplate(name).subscribe({
      next: () => {
        this.statusErr.set(false);
        this.statusMsg.set(`Template "${name}" deleted.`);
        this.syncRequested.emit();
      },
      error: (err) => {
        this.statusErr.set(true);
        this.statusMsg.set(err?.error?.message || 'Failed to delete template.');
      },
    });
  }
}
