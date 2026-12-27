import { Component, ElementRef, OnInit, OnDestroy, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { AnalyticsService } from '../../services/analytics.service';
import { Course } from '../../models/course.model';
import { StudentRegistrationPayload } from '../../models/student.model';
import {
  emailAddress,
  fieldError,
  optionalUrl,
  personName,
  phoneNumber,
  requiredText,
  whatsappNumber,
} from '../../validators/form-validators';

/** Registration is open for the Master Classes only. */
const MASTERCLASS_SLUG = 'masterclasses-season-01';

/** Shown until the live course details load, or if they cannot be loaded. */
const DEFAULT_COURSE: Pick<Course, 'title' | 'description' | 'duration' | 'mode'> = {
  title: 'Master Classes Season 01: Concept to Prototype',
  description: '1:1 scale clay model, Class-A digital surfaces, and running Maxi EV prototype.',
  duration: '16 Weeks',
  mode: 'hybrid',
};

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    @if (success()) {
      <div id="reg-done" class="done" role="status">
        <h1 id="reg-heading" class="done-title" tabindex="-1">Application received</h1>
        <p class="done-text">
          Thank you, {{ successName() }}. Our design faculty will review your background and contact you
          within 24 hours. Course details are on their way to your email and WhatsApp.
        </p>

        <dl class="spec">
          @if (confirmationRef()) {
            <div><dt>Reference</dt><dd class="mono">{{ confirmationRef() }}</dd></div>
          }
          <div><dt>Course</dt><dd>{{ successCourse() }}</dd></div>
          <div><dt>Batch</dt><dd>{{ successBatch() }}</dd></div>
          <div><dt>Studio</dt><dd>2NOMADS, Bhosari MIDC, Pune</dd></div>
        </dl>

        <div class="done-actions">
          <a [href]="successWhatsappUrl" target="_blank" rel="noopener" class="btn-primary">Message admissions on WhatsApp</a>
          <button type="button" class="link-btn" (click)="resetForm()">Register another student</button>
          <a routerLink="/" class="link-btn">Return to the website</a>
        </div>
      </div>
    } @else {
      <div class="top">
        <div>
          <h1 class="page-title">Apply for Master Classes Season 01</h1>
          <p class="page-sub">{{ course().duration }}, {{ modeLabel }}</p>
        </div>
        <ol class="stepper" aria-label="Application steps">
          @for (s of steps; track s.id) {
            <li>
              <button
                type="button"
                class="stepper-btn"
                [class.current]="step() === s.id"
                [class.complete]="s.id < step()"
                [disabled]="!canOpen(s.id)"
                [attr.aria-current]="step() === s.id ? 'step' : null"
                (click)="goTo(s.id)">
                <span class="stepper-mark" aria-hidden="true">{{ s.id < step() ? '' : s.id }}</span>
                <span class="stepper-label">{{ s.label }}</span>
              </button>
            </li>
          }
        </ol>
      </div>

      <div class="layout">
        <form class="form" [formGroup]="regForm" (ngSubmit)="next()" novalidate>
          @switch (step()) {
          @case (1) {
          <div class="step">
            <h2 id="reg-heading" class="step-title" tabindex="-1">About you</h2>

            <div class="grid">
              <div class="field">
                <label for="regFullName">Full name</label>
                <input id="regFullName" formControlName="fullName" type="text" maxlength="100" autocomplete="name" class="input"
                  [class.input-error]="invalid('fullName')" [attr.aria-invalid]="invalid('fullName')" aria-describedby="errFullName">
                <span id="errFullName" class="error">{{ errorText('fullName') }}</span>
              </div>

              <div class="field">
                <label for="regEmail">Email</label>
                <input id="regEmail" formControlName="email" type="email" maxlength="150" autocomplete="email" placeholder="name@example.com" class="input"
                  [class.input-error]="invalid('email')" [attr.aria-invalid]="invalid('email')" aria-describedby="errEmail">
                <span id="errEmail" class="error">{{ errorText('email') }}</span>
              </div>

              <div class="field">
                <label for="regPhone">Mobile number</label>
                <input id="regPhone" formControlName="phone" type="tel" maxlength="20" autocomplete="tel" placeholder="+91 98765 43210" class="input"
                  [class.input-error]="invalid('phone')" [attr.aria-invalid]="invalid('phone')" aria-describedby="errPhone">
                <span id="errPhone" class="error">{{ errorText('phone') }}</span>
              </div>

              <div class="field">
                <div class="label-row">
                  <label for="regWhatsapp">WhatsApp <span class="opt">Optional</span></label>
                  <button type="button" class="copy-btn" (click)="copyPhoneToWhatsApp()">Same as mobile</button>
                </div>
                <input id="regWhatsapp" formControlName="whatsappNumber" type="tel" placeholder="98765 43210" class="input"
                  maxlength="20" [class.input-error]="invalid('whatsappNumber')" [attr.aria-invalid]="invalid('whatsappNumber')" aria-describedby="errWhatsapp">
                <span id="errWhatsapp" class="error">{{ errorText('whatsappNumber') }}</span>
              </div>

              <div class="field">
                <label for="regCity">City <span class="opt">Optional</span></label>
                <input id="regCity" formControlName="city" type="text" maxlength="200" autocomplete="address-level2" class="input">
              </div>

              <div class="field">
                <label for="regPortfolio">Portfolio link <span class="opt">Optional</span></label>
                <input id="regPortfolio" formControlName="portfolioLink" type="url" placeholder="Behance, LinkedIn or website" class="input"
                  maxlength="500" [class.input-error]="invalid('portfolioLink')" [attr.aria-invalid]="invalid('portfolioLink')" aria-describedby="errPortfolio">
                <span id="errPortfolio" class="error">{{ errorText('portfolioLink') }}</span>
              </div>
            </div>

            <fieldset class="group">
              <legend class="legend">What do you do now?</legend>
              <div class="options options--4">
                @for (o of occupations; track o.value) {
                  <label class="option option--compact">
                    <input type="radio" class="sr-only" formControlName="occupation" [value]="o.value">
                    <span class="option-name">{{ o.label }}</span>
                  </label>
                }
              </div>
            </fieldset>

            @switch (f['occupation'].value) {
              @case ('student') {
                <div class="grid grid--after">
                  <div class="field">
                    <label for="regCollege">College or university</label>
                    <input id="regCollege" formControlName="collegeName" type="text" maxlength="200" autocomplete="organization" class="input"
                      [class.input-error]="invalid('collegeName')" [attr.aria-invalid]="invalid('collegeName')" aria-describedby="errCollege">
                    <span id="errCollege" class="error">{{ errorText('collegeName') }}</span>
                  </div>
                  <div class="field">
                    <label for="regDegree">Degree and branch</label>
                    <input id="regDegree" formControlName="degreeBranch" type="text" maxlength="200" placeholder="B.Des Industrial Design" class="input"
                      [class.input-error]="invalid('degreeBranch')" [attr.aria-invalid]="invalid('degreeBranch')" aria-describedby="errDegree">
                    <span id="errDegree" class="error">{{ errorText('degreeBranch') }}</span>
                  </div>
                  <div class="field">
                    <label for="regYear">Year of study</label>
                    <select id="regYear" formControlName="yearOfStudy" class="input select">
                      <option value="1st Year">1st year</option>
                      <option value="2nd Year">2nd year</option>
                      <option value="3rd Year">3rd year</option>
                      <option value="Final Year">Final year</option>
                      <option value="Recent Graduate">Recent graduate</option>
                    </select>
                  </div>
                </div>
              }
              @case ('working') {
                <div class="grid grid--after">
                  <div class="field">
                    <label for="regCompany">Company or studio</label>
                    <input id="regCompany" formControlName="companyName" type="text" maxlength="200" autocomplete="organization" class="input"
                      [class.input-error]="invalid('companyName')" [attr.aria-invalid]="invalid('companyName')" aria-describedby="errCompany">
                    <span id="errCompany" class="error">{{ errorText('companyName') }}</span>
                  </div>
                  <div class="field">
                    <label for="regJobTitle">Role</label>
                    <input id="regJobTitle" formControlName="jobTitle" type="text" maxlength="200" autocomplete="organization-title" placeholder="CAD modeller, product designer" class="input"
                      [class.input-error]="invalid('jobTitle')" [attr.aria-invalid]="invalid('jobTitle')" aria-describedby="errJobTitle">
                    <span id="errJobTitle" class="error">{{ errorText('jobTitle') }}</span>
                  </div>
                  <div class="field">
                    <label for="regExp">Experience</label>
                    <select id="regExp" formControlName="yearsExperience" class="input select">
                      <option value="0-1 years">0 to 1 years</option>
                      <option value="1-3 years">1 to 3 years</option>
                      <option value="3-5 years">3 to 5 years</option>
                      <option value="5+ years">5+ years</option>
                    </select>
                  </div>
                </div>
              }
              @default {
                <div class="grid grid--after">
                  <div class="field field--full">
                    <label for="regTools">Design tools you know <span class="opt">Optional</span></label>
                    <input id="regTools" formControlName="designTools" type="text" maxlength="200" placeholder="Alias, Blender, Rhino, Photoshop" class="input">
                  </div>
                </div>
              }
            }
          </div>

          }
          @case (2) {
          <div class="step">
            <h2 id="reg-heading" class="step-title" tabindex="-1">Batch and motivation</h2>

            <fieldset class="group">
              <legend class="legend">Preferred batch</legend>
              <div class="options options--2">
                @for (b of batches; track b.value) {
                  <label class="option">
                    <input type="radio" class="sr-only" formControlName="preferredBatch" [value]="b.value">
                    <span class="radio" aria-hidden="true"></span>
                    <span>
                      <span class="option-name">{{ b.name }}</span>
                      <span class="option-sub">{{ b.time }}</span>
                    </span>
                  </label>
                }
              </div>
            </fieldset>

            <div class="grid">
              <div class="field field--full">
                <label for="regWhyJoin">Why do you want to join 2NOMADS Academy?</label>
                <textarea id="regWhyJoin" formControlName="whyJoin" rows="4" maxlength="2000" class="input textarea"
                  placeholder="What do you want to design, sculpt or build?"
                  [class.input-error]="invalid('whyJoin')" [attr.aria-invalid]="invalid('whyJoin')" aria-describedby="errWhyJoin"></textarea>
                <span id="errWhyJoin" class="error">{{ errorText('whyJoin') }}</span>
              </div>
              <div class="field field--full">
                <label for="regNotes">Anything we should know? <span class="opt">Optional</span></label>
                <input id="regNotes" formControlName="additionalNotes" type="text" maxlength="200" placeholder="Accommodation, earlier experience" class="input">
              </div>
            </div>

            <p class="submit-note">Reviewed by 2NOMADS studio faculty. Your details are not shared with third parties.</p>
          </div>
          }
          }

          @if (error()) {
            <p class="alert" role="alert">{{ error() }}</p>
          }

          <div class="actions">
            @if (step() > 1) {
              <button type="button" class="btn-back" [disabled]="loading()" (click)="goTo(1)">Back</button>
            }
            <button type="submit" class="btn-primary" [disabled]="loading()">
              {{ step() < 2 ? 'Continue' : loading() ? 'Submitting…' : 'Submit application' }}
            </button>
          </div>
        </form>

        <!-- LIVE SUMMARY -->
        <aside class="aside" aria-label="About the course">
          <div class="summary">
            <img class="summary-img" src="/images/register/masterclass.webp" alt="Designers sculpting a full-size clay car in the studio" width="720" height="480">
            <div class="summary-body">
              <p class="summary-title">{{ course().title }}</p>
              <p class="summary-desc">{{ course().description }}</p>
              <p class="summary-meta">{{ course().duration }}, {{ modeLabel }}</p>
            </div>
          </div>

          <div class="help">
            <span class="help-title">Questions?</span>
            <a href="tel:+917385933321">+91 73859 33321</a>
            <a href="tel:+912027128267" class="help-landline">020-2712 8267</a>
            <a href="https://wa.me/917385933321?text=Hello%202NOMADS!%20I%20have%20a%20question%20about%20Academy%20admissions."
              target="_blank" rel="noopener">WhatsApp</a>
          </div>
        </aside>
      </div>
    }
  
`,
  styles: [`
    :host {
      display: block;
      scroll-margin-top: 68px;
      color: var(--atelier-ink);
      font-family: 'Inter', system-ui, sans-serif;
    }
    fieldset { border: 0; min-width: 0; }

    /* Title and steps */
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px 40px;
      padding: 20px 0;
      margin-bottom: 24px;
      border-bottom: 1px solid var(--atelier-line);
    }
    .page-title {
      font-family: var(--display);
      font-size: 28px;
      font-weight: 700;
      line-height: 1.15;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .page-sub { display: none; margin-top: 4px; font-size: 14px; color: #A9ADB5; }
    .stepper { display: flex; gap: 28px; list-style: none; }
    .stepper-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 0;
      background: none;
      border: 0;
      font: inherit;
      font-size: 14px;
      color: var(--atelier-muted);
      white-space: nowrap;
      cursor: pointer;
    }
    .stepper-btn:disabled { cursor: default; }
    .stepper-btn.current,
    .stepper-btn.complete { color: var(--atelier-ink); }
    .stepper-mark {
      position: relative;
      display: grid;
      place-items: center;
      flex: none;
      width: 26px;
      height: 26px;
      border: 1.5px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      font-size: 13px;
      font-weight: 600;
    }
    .current .stepper-mark { border-color: var(--atelier-accent); }
    .complete .stepper-mark { background: var(--atelier-accent); border-color: var(--atelier-accent); }
    .complete .stepper-mark::after {
      content: '';
      width: 5px;
      height: 10px;
      margin-top: -3px;
      border: solid #FFFFFF;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }

    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 320px;
      gap: 48px;
      align-items: start;
    }
    .step-title {
      font-family: var(--display);
      font-size: 21px;
      font-weight: 700;
      line-height: 1.2;
      letter-spacing: -0.015em;
      margin-bottom: 16px;
    }
    .step-title:focus,
    .done-title:focus { outline: none; }
    .group + .group,
    .grid + .group,
    .group + .grid { margin-top: 22px; }
    .legend {
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 10px;
    }

    /* Radio mark */
    .radio {
      flex: none;
      width: 20px;
      height: 20px;
      border: 1.5px solid rgba(255, 255, 255, 0.38);
      border-radius: 50%;
      transition: border 0.15s ease;
    }
    input:checked ~ .radio { border: 6px solid var(--atelier-accent); }

    /* Batch and occupation options */
    .options { display: grid; gap: 12px; }
    .options--2 { grid-template-columns: 1fr 1fr; }
    .options--4 { grid-template-columns: repeat(4, 1fr); }
    .option {
      position: relative;
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 11px 16px;
      background: var(--atelier-surface);
      border: 1px solid var(--atelier-line-strong);
      border-radius: var(--atelier-radius);
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .option:hover { border-color: rgba(255, 255, 255, 0.34); }
    .option:has(input:checked) {
      background: var(--atelier-surface-elevated);
      border-color: var(--atelier-accent);
    }
    .option--compact {
      justify-content: center;
      min-height: 44px;
      padding: 8px 12px;
      text-align: center;
    }
    .option-name { display: block; font-size: 15px; font-weight: 500; line-height: 1.3; }
    .option-sub { display: block; margin-top: 3px; font-size: 13.5px; color: var(--atelier-muted); }
    .option:has(input:focus-visible) {
      outline: 2px solid var(--atelier-ink);
      outline-offset: 2px;
      z-index: 1;
    }

    /* Fields */
    .grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px 18px;
      align-items: start;
    }
    .grid--after { margin-top: 16px; }
    .field { display: flex; flex-direction: column; min-width: 0; }
    .field--full { grid-column: 1 / -1; }
    .field label {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      margin-bottom: 6px;
    }
    .opt { margin-left: 4px; font-weight: 400; color: var(--atelier-muted); }
    .label-row { display: flex; justify-content: space-between; gap: 12px; }
    .copy-btn {
      align-self: flex-start;
      background: none;
      border: 0;
      font: inherit;
      font-size: 13px;
      line-height: 20px;
      color: var(--atelier-ink);
      text-decoration: underline;
      text-decoration-color: var(--atelier-accent);
      text-underline-offset: 4px;
      cursor: pointer;
    }
    .copy-btn:hover { color: var(--atelier-accent); }
    .input {
      width: 100%;
      height: 46px;
      padding: 0 15px;
      background: var(--atelier-surface);
      border: 1px solid var(--atelier-line-strong);
      border-radius: var(--atelier-radius);
      color: var(--atelier-ink);
      font: inherit;
      font-size: 16px;
      color-scheme: dark;
      transition: border-color 0.15s ease;
    }
    .input:hover { border-color: rgba(255, 255, 255, 0.34); }
    .input:focus {
      outline: 2px solid var(--atelier-accent);
      outline-offset: -1px;
      border-color: transparent;
    }
    .input::placeholder { color: #7C818B; opacity: 1; }
    .input-error { border-color: #FF8A80; }
    .textarea {
      height: auto;
      min-height: 112px;
      padding: 13px 15px;
      line-height: 1.55;
      resize: vertical;
    }
    .select {
      appearance: none;
      padding-right: 42px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23F3F2EE' stroke-width='1.5'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 16px center;
      cursor: pointer;
    }
    .error { font-size: 13.5px; line-height: 1.4; color: #FF9E95; }
    .error:not(:empty) { margin-top: 5px; }

    /* Actions */
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 22px;
    }
    .btn-back {
      min-height: 48px;
      padding: 10px 26px;
      background: none;
      border: 1px solid var(--atelier-line-strong);
      border-radius: var(--atelier-radius);
      color: var(--atelier-ink);
      font: inherit;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
    }
    .btn-back:hover { border-color: rgba(255, 255, 255, 0.34); }
    .alert {
      margin-top: 18px;
      padding: 11px 16px;
      border: 1px solid #FF8A80;
      border-radius: var(--atelier-radius);
      background: rgba(255, 138, 128, 0.08);
      font-size: 14.5px;
      line-height: 1.5;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 48px;
      padding: 10px 34px;
      background: var(--atelier-accent);
      border: 0;
      border-radius: var(--atelier-radius);
      color: #FFFFFF;
      font: inherit;
      font-size: 16px;
      font-weight: 600;
      text-align: center;
      text-decoration: none;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .btn-primary:hover:not(:disabled) { background: #e23e10; }
    .btn-primary:disabled { opacity: 0.6; cursor: progress; }
    .submit-note {
      margin-top: 16px;
      font-size: 13.5px;
      line-height: 1.5;
      color: var(--atelier-muted);
    }

    /* Summary */
    .summary {
      background: var(--atelier-surface);
      border-radius: var(--atelier-radius-md);
      overflow: hidden;
    }
    .summary-img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; }
    .summary-body { padding: 18px 20px 20px; }
    .summary-title {
      font-family: var(--display);
      font-size: 18px;
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: -0.01em;
    }
    .summary-desc {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 8;
      overflow: hidden;
      margin-top: 8px;
      font-size: 14px;
      line-height: 1.5;
      color: #A9ADB5;
    }
    .summary-meta { margin-top: 12px; font-size: 13.5px; line-height: 1.6; }
    .help {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 16px;
      padding: 16px 20px 0;
      font-size: 14px;
      line-height: 1.5;
    }
    .help-title { color: var(--atelier-muted); }
    .help a { color: var(--atelier-ink); text-decoration: none; }
    .help a:last-child {
      text-decoration: underline;
      text-decoration-color: var(--atelier-accent);
      text-underline-offset: 4px;
    }
    .help a:hover { color: var(--atelier-accent); }

    /* Success */
    .done { max-width: 640px; padding-top: 36px; }
    .done-title {
      font-family: var(--display);
      font-size: clamp(32px, 4vw, 44px);
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: -0.025em;
      margin-bottom: 14px;
    }
    .done-text { font-size: 16px; line-height: 1.65; color: #A9ADB5; margin-bottom: 28px; }
    .done .spec { border-top: 1px solid var(--atelier-line); }
    .done .spec > div {
      grid-template-columns: 120px minmax(0, 1fr);
      padding: 14px 0;
      border-bottom: 1px solid var(--atelier-line);
      font-size: 15px;
    }
    .mono { font-family: var(--atelier-mono); }
    .done-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 26px; margin-top: 32px; }
    .link-btn {
      background: none;
      border: 0;
      padding: 8px 0;
      font: inherit;
      font-size: 15px;
      color: var(--atelier-ink);
      text-decoration: underline;
      text-decoration-color: var(--atelier-line-strong);
      text-underline-offset: 5px;
      cursor: pointer;
    }
    .link-btn:hover { text-decoration-color: var(--atelier-accent); }

    button:focus-visible,
    a:focus-visible {
      outline: 2px solid var(--atelier-ink);
      outline-offset: 3px;
    }

    /* Taller desktop screens have room for more space */
    @media (min-width: 1081px) and (min-height: 820px) {
      .top { margin-bottom: 32px; }
      .step-title { font-size: 24px; margin-bottom: 20px; }
      .group + .group,
      .grid + .group,
      .group + .grid { margin-top: 28px; }
    }
    /* Short laptop screens */
    @media (min-width: 761px) and (max-height: 690px) {
      .top { padding: 10px 0; margin-bottom: 14px; }
      .step-title { margin-bottom: 10px; }
      .group + .group,
      .grid + .group,
      .group + .grid { margin-top: 14px; }
      .grid { row-gap: 10px; }
      .textarea { min-height: 88px; height: 88px; }
      .grid--after { margin-top: 12px; }
      .actions { margin-top: 14px; }
      .summary-desc { -webkit-line-clamp: 6; }
    }
    @media (max-width: 1080px) {
      .layout { grid-template-columns: minmax(0, 1fr); gap: 0; }
      .summary { display: none; }
      .page-sub { display: block; }
      .help { padding: 20px 0 0; }
      .top { gap: 24px; }
      .page-title { font-size: 24px; }
      .stepper { gap: 18px; }
    }
    @media (max-width: 940px) {
      .grid { grid-template-columns: 1fr 1fr; }
    }
    /* Phones and small tablets: Continue stays pinned to the bottom of the screen */
    @media (max-width: 760px) {
      .top { flex-direction: column; align-items: stretch; gap: 10px; padding: 12px 0 0; margin-bottom: 12px; border-bottom: 0; }
      .page-title { font-size: 20px; white-space: normal; }
      .stepper { gap: 8px; }
      .stepper li { flex: 1; }
      .stepper-btn { width: 100%; padding: 0 0 7px; border-bottom: 3px solid var(--atelier-line-strong); font-size: 13px; }
      .stepper-btn.current,
      .stepper-btn.complete { border-color: var(--atelier-accent); }
      .stepper-mark { display: none; }
      /* The step bar already names the step, so its heading is only for screen readers here */
      .step-title {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .group + .group,
      .grid + .group,
      .group + .grid { margin-top: 16px; }
      .legend { margin-bottom: 6px; }
      .options { gap: 8px; }
      .options--4 { grid-template-columns: 1fr 1fr; }
      .options--2 .option { align-items: flex-start; gap: 10px; padding: 7px 10px; }
      .options--2 .radio { display: none; }
      .option-name { font-size: 14.5px; }
      .option-sub { font-size: 12.5px; line-height: 1.35; }
      .grid { grid-template-columns: minmax(0, 1fr); gap: 14px; }
      .actions {
        position: sticky;
        bottom: 0;
        z-index: 2;
        margin: 16px -5vw 0;
        /* Right padding keeps the button clear of the floating WhatsApp button */
        padding: 12px 92px calc(12px + env(safe-area-inset-bottom)) 5vw;
        background: var(--atelier-ground);
        border-top: 1px solid var(--atelier-line-strong);
      }
      .btn-primary { flex: 1; padding: 10px 16px; }
      .done .btn-primary { flex: 1 0 100%; }
    }
    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; }
    }
  
`],
})
export class RegistrationComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private analytics = inject(AnalyticsService);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private occSub?: Subscription;

  readonly steps: Array<{ id: 1 | 2; label: string }> = [
    { id: 1, label: 'About you' },
    { id: 2, label: 'Batch and motivation' },
  ];

  private readonly stepFields: Record<1 | 2, string[]> = {
    1: ['fullName', 'email', 'phone', 'whatsappNumber', 'portfolioLink', 'collegeName', 'degreeBranch', 'companyName', 'jobTitle'],
    2: ['preferredBatch', 'whyJoin'],
  };

  readonly batches = [
    {
      value: 'Weekday Evening (6:30 PM - 10:00 PM)',
      name: 'Weekday evenings',
      time: 'Monday to Friday, 6:30 PM – 10:00 PM',
    },
    {
      value: 'Sunday Intensive (11:00 AM - 8:00 PM)',
      name: 'Sunday intensive',
      time: 'Every Sunday, 11:00 AM – 8:00 PM',
    },
  ];

  readonly occupations = [
    { value: 'student', label: 'Student' },
    { value: 'working', label: 'Working professional' },
    { value: 'freelancer', label: 'Freelancer' },
    { value: 'other', label: 'Other' },
  ];

  course = signal(DEFAULT_COURSE);
  step = signal<1 | 2>(1);
  loading = signal(false);
  success = signal(false);
  successName = signal('');
  successCourse = signal('');
  successBatch = signal('');
  confirmationRef = signal('');
  error = signal<string | null>(null);

  regForm: FormGroup = this.fb.group({
    fullName: ['', personName()],
    email: ['', emailAddress()],
    phone: ['', phoneNumber()],
    whatsappNumber: ['', whatsappNumber()],
    city: [''],
    occupation: ['student', Validators.required],
    collegeName: [''],
    degreeBranch: [''],
    yearOfStudy: ['2nd Year'],
    companyName: [''],
    jobTitle: [''],
    yearsExperience: ['1-3 years'],
    designTools: [''],
    portfolioLink: ['', optionalUrl()],
    whyJoin: ['', requiredText('Tell us why you want to join', 10, 'Write at least 10 characters')],
    preferredBatch: ['Weekday Evening (6:30 PM - 10:00 PM)', Validators.required],
    additionalNotes: [''],
  });

  get f() {
    return this.regForm.controls;
  }

  get successWhatsappUrl(): string {
    const ref = this.confirmationRef() ? ` (${this.confirmationRef()})` : '';
    const text = `Hello 2NOMADS! I have submitted my application${ref} for ${this.successCourse()}.`;
    return `https://wa.me/917385933321?text=${encodeURIComponent(text)}`;
  }

  get modeLabel(): string {
    const labels: Record<string, string> = { offline: 'In studio', online: 'Online', hybrid: 'Hybrid' };
    return labels[this.course().mode] || this.course().mode;
  }

  errorText(name: string): string {
    return fieldError(this.f[name]);
  }

  invalid(name: string): boolean {
    return this.f[name].touched && this.f[name].invalid;
  }

  isStepComplete(step: 1 | 2): boolean {
    return this.stepFields[step].every((name) => this.f[name].valid);
  }

  ngOnInit(): void {
    this.loadCourse();

    this.occSub = this.f['occupation'].valueChanges.subscribe((occ) => {
      if (occ === 'student') {
        this.f['collegeName'].setValidators(requiredText('Enter your college or university'));
        this.f['degreeBranch'].setValidators(requiredText('Enter your degree and branch'));
        this.f['companyName'].clearValidators();
        this.f['jobTitle'].clearValidators();
      } else if (occ === 'working') {
        this.f['companyName'].setValidators(requiredText('Enter your company or studio'));
        this.f['jobTitle'].setValidators(requiredText('Enter your role'));
        this.f['collegeName'].clearValidators();
        this.f['degreeBranch'].clearValidators();
      } else {
        this.f['collegeName'].clearValidators();
        this.f['degreeBranch'].clearValidators();
        this.f['companyName'].clearValidators();
        this.f['jobTitle'].clearValidators();
      }
      this.f['collegeName'].updateValueAndValidity();
      this.f['degreeBranch'].updateValueAndValidity();
      this.f['companyName'].updateValueAndValidity();
      this.f['jobTitle'].updateValueAndValidity();
    });

    // Initialize validators for default 'student'
    this.f['collegeName'].setValidators(requiredText('Enter your college or university'));
    this.f['degreeBranch'].setValidators(requiredText('Enter your degree and branch'));
    this.f['collegeName'].updateValueAndValidity();
    this.f['degreeBranch'].updateValueAndValidity();
  }

  ngOnDestroy(): void {
    this.occSub?.unsubscribe();
  }

  private loadCourse(): void {
    this.api.getCourseBySlug(MASTERCLASS_SLUG).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.course.set({
            ...res.data,
            description: res.data.description?.replace(/\bClassic Legend\b/g, 'Classic Legends'),
          });
        }
      },
      error: () => {
        // Keeps DEFAULT_COURSE
      },
    });
  }

  /** A step opens once every step before it is complete. */
  canOpen(step: 1 | 2): boolean {
    return !this.loading() && this.steps.every((s) => s.id >= step || this.isStepComplete(s.id));
  }

  goTo(step: 1 | 2): void {
    this.error.set(null);
    this.step.set(step);
    this.focusHeading();
  }

  /** Continue to the next step, or submit from the last one. */
  next(): void {
    const step = this.step();
    if (!this.isStepComplete(step)) {
      this.stepFields[step].forEach((name) => this.f[name].markAsTouched());
      this.focusFirstError();
      return;
    }
    if (step === 2) {
      this.onSubmit();
    } else {
      this.goTo(2);
    }
  }

  private focusHeading(): void {
    if (!this.isBrowser) return;
    setTimeout(() => {
      this.host.nativeElement.scrollIntoView({ block: 'start' });
      document.getElementById('reg-heading')?.focus({ preventScroll: true });
    });
  }

  private focusFirstError(): void {
    if (!this.isBrowser) return;
    setTimeout(() => {
      const target = document.querySelector<HTMLElement>('.input-error');
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target?.focus({ preventScroll: true });
    });
  }

  copyPhoneToWhatsApp(): void {
    const ph = this.regForm.get('phone')?.value;
    if (ph) {
      this.regForm.patchValue({ whatsappNumber: ph });
    }
  }

  onSubmit(): void {
    const incomplete = this.steps.find((s) => !this.isStepComplete(s.id));
    if (incomplete) {
      this.goTo(incomplete.id);
      this.stepFields[incomplete.id].forEach((name) => this.f[name].markAsTouched());
      this.focusFirstError();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const val = this.regForm.value;
    const courseTitle = this.course().title;

    const payload: StudentRegistrationPayload = {
      fullName: val.fullName,
      email: val.email,
      phone: val.phone,
      whatsappNumber: val.whatsappNumber || null,
      courseId: MASTERCLASS_SLUG,
      city: val.city || null,
      occupation: val.occupation || null,
      collegeName: val.collegeName || null,
      degreeBranch: val.degreeBranch || null,
      yearOfStudy: val.yearOfStudy || null,
      companyName: val.companyName || null,
      jobTitle: val.jobTitle || null,
      yearsExperience: val.yearsExperience || null,
      designTools: val.designTools || null,
      portfolioLink: val.portfolioLink || null,
      preferredBatch: val.preferredBatch || null,
      whyJoin: val.whyJoin || null,
      notes: val.additionalNotes || null,
    };

    this.api.registerStudent(payload).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          this.success.set(true);
          this.successName.set(val.fullName);
          this.successCourse.set(courseTitle);
          this.successBatch.set(val.preferredBatch);
          this.analytics.trackCourseRegistration(
            courseTitle,
            val.preferredBatch
          );
          // First block of the saved record's id, so staff can match it to the application.
          this.confirmationRef.set(res.data?.id ? res.data.id.split('-')[0].toUpperCase() : '');
          this.focusHeading();
        } else {
          this.error.set(res.message || 'Registration failed.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Failed to submit registration. Please verify your details.');
      },
    });
  }

  resetForm(): void {
    this.success.set(false);
    this.error.set(null);
    this.regForm.reset({
      occupation: 'student',
      yearOfStudy: '2nd Year',
      yearsExperience: '1-3 years',
      preferredBatch: 'Weekday Evening (6:30 PM - 10:00 PM)',
    });
    this.goTo(1);
  }
}
