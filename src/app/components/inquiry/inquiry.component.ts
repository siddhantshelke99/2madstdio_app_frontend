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
            <div class="form-kicker">
              <span class="kicker-rule"></span>
              <span>PROJECT &amp; ADMISSIONS DESK</span>
            </div>
            <div class="inq-type-selector" role="group" aria-label="Inquiry Classification">
              <button
                type="button"
                class="inq-seg-btn"
                [class.active]="inquiryForm.get('type')?.value === 'studio_project'"
                (click)="setInquiryType('studio_project')">
                <span class="seg-dot"></span>
                <span>OEM / Studio Project</span>
              </button>
              <button
                type="button"
                class="inq-seg-btn"
                [class.active]="inquiryForm.get('type')?.value === 'academy_general'"
                (click)="setInquiryType('academy_general')">
                <span class="seg-dot"></span>
                <span>Academy &amp; Masterclass</span>
              </button>
            </div>
          </div>

          <h3 class="form-title">Send a Project Brief</h3>
          <p class="form-subtitle">
            Connect directly with founder R Donshong Koren and the 2NOMADS engineering team regarding scale clay models, prototype builds, or academy cohorts.
          </p>
        </div>

        @if (success()) {
          <div class="alert-box alert-success">
            <div class="alert-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <div>
              <strong class="alert-heading">Inquiry Dispatched</strong>
              <p class="alert-text">
                Thank you for reaching out. Your project brief has been received by our studio director and will be reviewed within 24 business hours.
              </p>
              <button type="button" class="btn-reset" (click)="resetForm()">Send Another Inquiry</button>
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
              <span class="field-label">Your Name / Organization</span>
              <input formControlName="name" maxlength="150" [class.is-invalid]="errorText('name')" [attr.aria-invalid]="!!errorText('name')" [attr.aria-describedby]="errorText('name') ? 'inq-name-error' : null" placeholder="e.g. Rakesh Sharma / Atelier Mobility" autocomplete="name">
              @if (errorText('name'); as message) {
                <span class="field-error" id="inq-name-error">{{ message }}</span>
              }
            </label>

            <label class="field-group">
              <span class="field-label">Email Address</span>
              <input formControlName="email" maxlength="150" [class.is-invalid]="errorText('email')" [attr.aria-invalid]="!!errorText('email')" [attr.aria-describedby]="errorText('email') ? 'inq-email-error' : null" type="email" placeholder="contact&#64;company.com" autocomplete="email">
              @if (errorText('email'); as message) {
                <span class="field-error" id="inq-email-error">{{ message }}</span>
              }
            </label>
          </div>

          <div class="grid-2">
            <label class="field-group">
              <span class="field-label">Phone / WhatsApp Number</span>
              <input formControlName="phone" maxlength="20" [class.is-invalid]="errorText('phone')" [attr.aria-invalid]="!!errorText('phone')" [attr.aria-describedby]="errorText('phone') ? 'inq-phone-error' : null" type="tel" placeholder="+91 98765 43210" autocomplete="tel">
              @if (errorText('phone'); as message) {
                <span class="field-error" id="inq-phone-error">{{ message }}</span>
              }
            </label>

            <label class="field-group">
              <span class="field-label">Selected Track</span>
              <input
                type="text"
                readonly
                [value]="inquiryForm.get('type')?.value === 'studio_project' ? 'Studio — Clay & Prototype' : 'Academy — Masterclass & Courses'"
                class="readonly-track">
            </label>
          </div>

          <label class="field-group">
            <span class="field-label">Project Scope or Inquiry Details</span>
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
              <span>Transmitting Brief...</span>
            } @else {
              <span>Send Studio Inquiry</span>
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
    .inquiry-wrapper {
      width: 100%;
    }
    .inq-form-card {
      background: #0A0B0D;
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 2px;
      padding: 32px 32px;
      color: #F3F2EE;
    }
    @media (max-width: 600px) {
      .inq-form-card {
        padding: 22px 18px;
      }
    }
    .form-header {
      margin-bottom: 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      padding-bottom: 20px;
    }
    .form-header-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 14px;
    }
    .form-kicker {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #8E929B;
    }
    .kicker-rule {
      width: 22px;
      height: 1px;
      background: #ff4d1c;
    }
    .inq-type-selector {
      display: inline-flex;
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 2px;
      overflow: hidden;
    }
    .inq-seg-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 13px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      background: transparent;
      color: #8E929B;
      border: none;
      cursor: pointer;
      transition: background 0.18s ease, color 0.18s ease;
    }
    .seg-dot {
      width: 5px;
      height: 5px;
      border-radius: 1px;
      background: rgba(255, 255, 255, 0.22);
      transition: background 0.18s ease;
    }
    .inq-seg-btn + .inq-seg-btn {
      border-left: 1px solid rgba(255, 255, 255, 0.14);
    }
    .inq-seg-btn:hover {
      color: #F3F2EE;
      background: rgba(255, 255, 255, 0.03);
    }
    .inq-seg-btn.active {
      background: #F3F2EE;
      color: #0A0B0D;
    }
    .inq-seg-btn.active .seg-dot {
      background: #ff4d1c;
    }
    .form-title {
      font-family: var(--display, 'Neurial Grotesk', sans-serif);
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: #F3F2EE;
      margin: 0 0 6px;
    }
    .form-subtitle {
      font-size: 13px;
      color: #8E929B;
      line-height: 1.55;
      margin: 0;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 18px;
      margin-bottom: 18px;
    }
    .field-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 18px;
    }
    .grid-2 .field-group {
      margin-bottom: 0;
    }
    .field-label {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #8E929B;
    }
    input, textarea {
      width: 100%;
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 2px;
      color: #F3F2EE;
      padding: 12px 14px;
      font-family: inherit;
      font-size: 13.5px;
      transition: border-color 0.2s ease, background 0.2s ease;
      outline: none;
      box-sizing: border-box;
    }
    input::placeholder, textarea::placeholder {
      color: rgba(142, 146, 155, 0.55);
    }
    input:focus, textarea:focus {
      border-color: #ff4d1c;
      background: #16191F;
    }
    input.is-invalid, textarea.is-invalid {
      border-color: #f87171;
    }
    .readonly-track {
      color: #8E929B;
      background: rgba(18, 20, 24, 0.6);
      cursor: default;
    }
    .field-error {
      color: #f87171;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 12px;
      line-height: 1.4;
    }
    .btn-submit {
      width: 100%;
      padding: 16px 24px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      background: #ff4d1c;
      color: #FFFFFF;
      border: 1px solid #ff4d1c;
      border-radius: 2px;
      cursor: pointer;
      transition: background 0.2s ease, transform 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }
    .btn-submit:hover:not(:disabled) {
      background: #e23e10;
      transform: translateY(-1px);
    }
    .btn-submit:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .alert-box {
      display: flex;
      gap: 14px;
      padding: 18px;
      border-radius: 2px;
      margin-bottom: 24px;
    }
    .alert-success {
      background: rgba(34, 197, 94, 0.08);
      border: 1px solid rgba(34, 197, 94, 0.35);
      color: #d1fae5;
    }
    .alert-danger {
      background: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(239, 68, 68, 0.35);
      color: #fecaca;
    }
    .alert-icon {
      flex-shrink: 0;
      margin-top: 2px;
    }
    .alert-heading {
      font-size: 14px;
      color: #F3F2EE;
      display: block;
      margin-bottom: 4px;
    }
    .alert-text {
      font-size: 13px;
      line-height: 1.5;
      color: #8E929B;
      margin: 0;
    }
    .btn-reset {
      margin-top: 12px;
      background: #ff4d1c;
      border: none;
      color: #FFFFFF;
      padding: 8px 16px;
      border-radius: 2px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      cursor: pointer;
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
