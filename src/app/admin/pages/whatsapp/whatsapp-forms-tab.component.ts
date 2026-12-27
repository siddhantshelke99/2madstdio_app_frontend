import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminApiService,
  WhatsAppFormRecord,
  WhatsAppFormSubmissionRecord,
} from '../../services/admin-api.service';

@Component({
  selector: 'app-whatsapp-forms-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./whatsapp-studio.css'],
  template: `
    <div class="wa-grid-12">
      <!-- LEFT: FORMS LIST & META FLOW LINKING -->
      <div class="wa-col-7 wa-panel wa-stack-md">
        <div class="wa-panel-header">
          <div>
            <h2 class="wa-panel-title">WhatsApp Forms &amp; Flows</h2>
            <p class="wa-panel-sub">
              Send interactive forms in Inbox chats. Link a Meta Flow ID for native in-WhatsApp forms, or use automatic website CTA fallback.
            </p>
          </div>
          <button type="button" (click)="showCreate = !showCreate" class="wa-btn-primary">
            {{ showCreate ? 'Cancel' : '+ New Form' }}
          </button>
        </div>

        @if (statusMsg()) {
          <div class="wa-alert wa-alert-success">{{ statusMsg() }}</div>
        }

        @if (showCreate) {
          <div class="wa-subbox wa-stack-sm">
            <div class="wa-field-row">
              <div>
                <label class="wa-label">Form Title *</label>
                <input type="text" [(ngModel)]="newTitle" placeholder="e.g. Workshop RSVP" class="wa-input" />
              </div>
              <div>
                <label class="wa-label">Slug *</label>
                <input type="text" [(ngModel)]="newName" placeholder="workshop_rsvp" class="wa-input wa-mono" />
              </div>
            </div>
            <div>
              <label class="wa-label">Description *</label>
              <input type="text" [(ngModel)]="newDescription" placeholder="Collect attendee name, phone, and preferred slot" class="wa-input" />
            </div>
            <div class="wa-field-row">
              <div>
                <label class="wa-label">Button Label</label>
                <input type="text" [(ngModel)]="newCtaText" maxlength="20" placeholder="Open Form" class="wa-input" />
              </div>
              <div>
                <label class="wa-label">Meta Flow ID (optional)</label>
                <input type="text" [(ngModel)]="newMetaFlowId" placeholder="e.g. 123456789012345" class="wa-input wa-mono" />
              </div>
            </div>
            <div class="wa-flex-end">
              <button type="button" (click)="createForm()" class="wa-btn-primary">Create Form</button>
            </div>
          </div>
        }

        <div class="wa-stack-sm">
          @for (f of forms(); track f.id) {
            <div class="wa-subbox wa-stack-sm">
              <div class="wa-flex-between" style="flex-wrap: wrap; gap: 8px;">
                <div>
                  <div style="font-size: 14px; font-weight: 700; color: var(--adm-text-strong);">
                    {{ f.title }}
                    <span class="wa-badge" style="margin-left: 6px; font-size: 10px;">{{ f.targetType }}</span>
                  </div>
                  <div style="font-size: 12px; color: var(--adm-text-muted); margin-top: 2px;">{{ f.description }}</div>
                </div>
                <div class="wa-flex-row" style="gap: 8px;">
                  <span class="wa-badge wa-badge-green">{{ f.submissionCount }} submissions</span>
                  <button type="button" (click)="viewSubmissions(f)" class="wa-btn-secondary" style="font-size: 11.5px;">
                    View Responses
                  </button>
                </div>
              </div>

              <div class="wa-flex-row" style="gap: 8px; padding-top: 8px; border-top: 1px solid var(--adm-border);">
                <input
                  type="text"
                  [(ngModel)]="f.metaFlowId"
                  placeholder="Paste Meta Flow ID (from WhatsApp Manager) for native in-chat form..."
                  class="wa-input wa-mono"
                  style="flex: 1; font-size: 11.5px;" />
                <button type="button" (click)="saveFlowId(f)" class="wa-btn-secondary" style="font-size: 11.5px;">
                  Save Flow ID
                </button>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- RIGHT: SUBMISSIONS VIEWER -->
      <div class="wa-col-5 wa-panel wa-stack-md">
        <div class="wa-panel-header">
          <div>
            <h3 class="wa-panel-title" style="font-size: 14.5px;">
              {{ selectedForm() ? selectedForm()!.title + ' · Responses' : 'Form Submissions' }}
            </h3>
            <p class="wa-panel-sub">Responses submitted by contacts via WhatsApp Flows.</p>
          </div>
        </div>

        <div class="wa-stack-sm" style="max-height: 520px; overflow-y: auto;">
          @for (s of submissions(); track s.id) {
            <div class="wa-subbox wa-stack-sm">
              <div class="wa-flex-between">
                <span style="font-weight: 700; font-size: 12.5px;">{{ s.contactName || ('+' + s.phoneNumber) }}</span>
                <span class="wa-mono" style="font-size: 10.5px; color: var(--adm-text-muted);">{{ s.submittedAt | date:'short' }}</span>
              </div>
              <pre style="margin: 0; font-size: 11px; white-space: pre-wrap; color: var(--adm-text-muted);">{{ s.payload | json }}</pre>
            </div>
          } @empty {
            <div style="padding: 32px; text-align: center; font-size: 12.5px; color: var(--adm-text-muted);">
              {{ selectedForm() ? 'No submissions received for this form yet.' : 'Click "View Responses" on any form to inspect submissions.' }}
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class WhatsAppFormsTabComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  forms = signal<WhatsAppFormRecord[]>([]);
  selectedForm = signal<WhatsAppFormRecord | null>(null);
  submissions = signal<WhatsAppFormSubmissionRecord[]>([]);
  statusMsg = signal('');

  showCreate = false;
  newTitle = '';
  newName = '';
  newDescription = '';
  newCtaText = 'Open Form';
  newMetaFlowId = '';

  ngOnInit(): void {
    this.loadForms();
  }

  loadForms(): void {
    this.adminApi.listWhatsAppForms().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.forms.set(res.data);
        }
      },
    });
  }

  createForm(): void {
    if (!this.newTitle.trim() || !this.newName.trim() || !this.newDescription.trim()) return;
    this.adminApi
      .createWhatsAppForm({
        name: this.newName.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'),
        title: this.newTitle.trim(),
        description: this.newDescription.trim(),
        ctaText: this.newCtaText.trim() || 'Open Form',
        metaFlowId: this.newMetaFlowId.trim() || null,
      })
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.showCreate = false;
            this.newTitle = '';
            this.newName = '';
            this.newDescription = '';
            this.newMetaFlowId = '';
            this.statusMsg.set('Form created.');
            this.loadForms();
          }
        },
      });
  }

  saveFlowId(f: WhatsAppFormRecord): void {
    this.adminApi.updateWhatsAppForm(f.id, { metaFlowId: f.metaFlowId || null }).subscribe({
      next: () => this.statusMsg.set(`Updated Flow ID for "${f.title}".`),
    });
  }

  viewSubmissions(f: WhatsAppFormRecord): void {
    this.selectedForm.set(f);
    this.adminApi.listWhatsAppFormSubmissions(f.id).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.submissions.set(res.data);
        }
      },
    });
  }
}
