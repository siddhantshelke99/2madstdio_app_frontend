import { Component, ElementRef, inject, signal } from '@angular/core';
import { AnalyticsService } from '../../services/analytics.service';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { emailAddress, fieldError, phoneNumber, requiredText } from '../../validators/form-validators';

@Component({
  selector: 'app-inquiry',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="inquiry-wrapper">
      <form class="inq-form-card" [formGroup]="inquiryForm" (ngSubmit)="onSubmit()">
        <div class="form-header">
          <div class="form-header-top">
            <div class="inq-type-selector" role="group" aria-label="Inquiry Classification">
              <button
                type="button"
                class="inq-seg-btn"
                [class.active]="inquiryForm.get('type')?.value === 'studio_project'"
                (click)="setInquiryType('studio_project')">
                <span>Studio project</span>
              </button>
              <button
                type="button"
                class="inq-seg-btn"
                [class.active]="inquiryForm.get('type')?.value === 'academy_general'"
                (click)="setInquiryType('academy_general')">
                <span>Academy</span>
              </button>
            </div>
          </div>

          <h3 class="form-title">Send us a message</h3>
        </div>

        @if (success()) {
          <div class="alert-box alert-success">
            <div class="alert-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <div>
              <strong class="alert-heading">Message sent</strong>
              <p class="alert-text">
                Thank you for reaching out. Your project brief has been received by our studio director and will be reviewed within 24 business hours.
              </p>
              <button type="button" class="btn-reset" (click)="resetForm()">Send another message</button>
            </div>
          </div>
        }

        @if (error()) {
          <div class="alert-box alert-danger">
            <div class="alert-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <div>
              <strong class="alert-heading">Submission Error</strong>
              <p class="alert-text">{{ error() }}</p>
            </div>
          </div>
        }

        @if (!success()) {
          <div class="grid-2">
            <label class="field-group">
              <span class="field-label">Your name or company</span>
              <input formControlName="name" maxlength="150" [class.is-invalid]="errorText('name')" [attr.aria-invalid]="!!errorText('name')" [attr.aria-describedby]="errorText('name') ? 'inq-name-error' : null" placeholder="e.g. Rakesh Sharma / Atelier Mobility" autocomplete="name">
              @if (errorText('name'); as message) {
                <span class="field-error" id="inq-name-error">{{ message }}</span>
              }
            </label>

            <label class="field-group">
              <span class="field-label">Email</span>
              <input formControlName="email" maxlength="150" [class.is-invalid]="errorText('email')" [attr.aria-invalid]="!!errorText('email')" [attr.aria-describedby]="errorText('email') ? 'inq-email-error' : null" type="email" placeholder="contact&#64;company.com" autocomplete="email">
              @if (errorText('email'); as message) {
                <span class="field-error" id="inq-email-error">{{ message }}</span>
              }
            </label>
          </div>

          <div class="grid-2">
            <label class="field-group">
              <span class="field-label">Phone or WhatsApp</span>
              <input formControlName="phone" maxlength="20" [class.is-invalid]="errorText('phone')" [attr.aria-invalid]="!!errorText('phone')" [attr.aria-describedby]="errorText('phone') ? 'inq-phone-error' : null" type="tel" placeholder="+91 98765 43210" autocomplete="tel">
              @if (errorText('phone'); as message) {
                <span class="field-error" id="inq-phone-error">{{ message }}</span>
              }
            </label>

            <label class="field-group">
              <span class="field-label">About</span>
              <input
                type="text"
                readonly
                [value]="inquiryForm.get('type')?.value === 'studio_project' ? 'Studio — Clay & Prototype' : 'Academy — Masterclass & Courses'"
                class="readonly-track">
            </label>
          </div>

          <label class="field-group">
            <span class="field-label">Your message</span>
            <textarea
              formControlName="message" maxlength="3000" [class.is-invalid]="errorText('message')" [attr.aria-invalid]="!!errorText('message')" [attr.aria-describedby]="errorText('message') ? 'inq-message-error' : null"
              rows="4"
              placeholder="Outline your vehicle programme, scale (1:4, 1:1), target timeline, or academy questions..."></textarea>
            @if (errorText('message'); as message) {
              <span class="field-error" id="inq-message-error">{{ message }}</span>
            }
          </label>

          <button type="submit" class="btn-submit" [disabled]="loading()">
            @if (loading()) {
              <span>Sending...</span>
            } @else {
              <span>Send message</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="13 6 19 12 13 18"></polyline>
              </svg>
            }
          </button>
        }
      </form>
    </div>
  `,
  styles: [`
    :host { display: block; color: var(--atelier-ink); font-family: var(--display); }
    .form-header { display: flex; flex-direction: column-reverse; gap: 14px; margin-bottom: 32px; }
    .form-title { margin: 0; font: 700 clamp(26px, 2.4vw, 40px)/1.1 var(--display); letter-spacing: -0.025em; }
    .inq-type-selector { display: flex; gap: 28px; }
    .inq-seg-btn { min-height: 44px; padding: 0; border: 0; background: none; color: #a9acb3; font: 500 19px/1 var(--display); cursor: pointer; }
    .inq-seg-btn span { padding-bottom: 5px; background: linear-gradient(var(--atelier-accent), var(--atelier-accent)) 0 100% / 0 3px no-repeat; transition: background-size 0.45s cubic-bezier(0.2, 0.8, 0.2, 1); }
    .inq-seg-btn:hover, .inq-seg-btn.active { color: var(--atelier-ink); }
    .inq-seg-btn.active span { background-size: 100% 3px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 28px 40px; margin-bottom: 28px; }
    .field-group { display: flex; flex-direction: column; min-width: 0; }
    .field-label { color: #a9acb3; font-size: 15px; font-weight: 500; line-height: 1.4; }
    input, textarea {
      width: 100%;
      min-height: 48px;
      padding: 10px 0;
      border: 0;
      border-bottom: 1px solid rgba(243, 242, 238, 0.28);
      border-radius: 0;
      outline: 0;
      background: transparent;
      color: var(--atelier-ink);
      font: 400 19px/1.4 var(--display);
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    textarea { resize: vertical; }
    ::placeholder { color: #8e929b; opacity: 0.85; }
    input:focus, textarea:focus { border-color: var(--atelier-accent); box-shadow: 0 1px 0 var(--atelier-accent); }
    .is-invalid { border-color: #ef5350; }
    .readonly-track { color: #a9acb3; cursor: default; }
    .field-error { margin-top: 8px; color: #ff8a80; font-size: 15px; line-height: 1.4; }
    .btn-submit, .btn-reset { display: inline-flex; align-items: center; gap: 12px; min-height: 56px; margin-top: 32px; padding: 0 28px; border: 0; background: var(--atelier-accent); color: var(--atelier-ground); font: 700 17px/1 var(--display); cursor: pointer; transition: background 0.25s; }
    .btn-submit:hover:not(:disabled), .btn-reset:hover { background: var(--atelier-ink); }
    .btn-submit:disabled { opacity: 0.55; cursor: not-allowed; }
    button:focus-visible { outline: 2px solid var(--atelier-accent); outline-offset: 4px; }
    .alert-box { display: flex; gap: 14px; margin-bottom: 28px; }
    .alert-icon { flex: none; margin-top: 3px; }
    .alert-success .alert-icon { color: #4ade80; }
    .alert-danger .alert-icon { color: #ff8a80; }
    .alert-heading { font-size: 21px; }
    .alert-text { margin: 6px 0 0; color: #a9acb3; font-size: 17px; line-height: 1.5; }
    @media (max-width: 600px) {
      .grid-2 { grid-template-columns: minmax(0, 1fr); }
      .btn-submit { width: 100%; justify-content: center; }
    }
  `],
})
export class InquiryComponent {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private analytics = inject(AnalyticsService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  loading = signal(false);
  success = signal(false);
  error = signal<string | null>(null);

  inquiryForm: FormGroup = this.fb.group({
    name: ['', requiredText('Enter your name or company', 2)],
    email: ['', emailAddress()],
    phone: ['', phoneNumber({ landline: true })],
    type: ['studio_project', Validators.required],
    message: ['', requiredText('Tell us about your project or question', 10, 'Write at least 10 characters')],
  });

  get f() {
    return this.inquiryForm.controls;
  }

  errorText(name: string): string {
    return fieldError(this.f[name]);
  }

  setInquiryType(type: 'studio_project' | 'academy_general'): void {
    this.inquiryForm.patchValue({ type });
  }

  onSubmit(): void {
    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.is-invalid')?.focus());
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const val = this.inquiryForm.value;
    this.api.submitInquiry(val).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          this.success.set(true);
          this.analytics.trackInquirySubmit(val.type || 'studio_project', 'inquiry_form');
        } else {
          this.error.set(res.message || 'Submission failed.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Failed to submit inquiry.');
      },
    });
  }

  resetForm(): void {
    this.success.set(false);
    this.error.set(null);
    this.inquiryForm.reset({
      type: 'studio_project',
    });
  }
}
