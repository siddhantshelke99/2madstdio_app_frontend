import { Component, OnInit, OnDestroy, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { AnalyticsService } from '../../services/analytics.service';
import { Course } from '../../models/course.model';
import { StudentRegistrationPayload } from '../../models/student.model';

const DEFAULT_COURSES: Course[] = [
  {
    id: '484296ae-092f-4095-844f-afd6b915d644',
    title: 'Master Classes Season 01: Concept to Prototype',
    slug: 'masterclasses-season-01',
    description: '1:1 scale clay model, Class-A digital surfaces, and running Maxi EV prototype.',
    duration: '16 Weeks',
    mode: 'hybrid',
    fee: 120000,
    syllabus: [],
    isPublished: true,
    createdAt: '2026-11-24',
    updatedAt: '2026-11-24',
  },
  {
    id: '8aa68545-b7de-4c0b-b236-613227f065bd',
    title: 'Transportation Design',
    slug: 'transportation-design',
    description: 'Vehicle architecture, proportion sketching, digital rendering, and OEM portfolio decks.',
    duration: '12 Weeks',
    mode: 'hybrid',
    fee: 65000,
    syllabus: [],
    isPublished: true,
    createdAt: '2026-11-24',
    updatedAt: '2026-11-24',
  },
  {
    id: '06866321-6add-4bbe-8837-40285566f250',
    title: 'Clay Modelling',
    slug: 'clay-modelling',
    description: 'Studio tools, armatures, tape layout, surfacing, and highlight reading under studio neon.',
    duration: '8 Weeks',
    mode: 'offline',
    fee: 75000,
    syllabus: [],
    isPublished: true,
    createdAt: '2026-11-24',
    updatedAt: '2026-11-24',
  },
  {
    id: '53d043ce-848d-4599-9820-ee60e434576c',
    title: 'Digital Sculpting',
    slug: 'digital-sculpting',
    description: 'Class-A surfacing in Autodesk Alias, NURBS theory, SubD, and 5-axis CNC mill data prep.',
    duration: '10 Weeks',
    mode: 'hybrid',
    fee: 60000,
    syllabus: [],
    isPublished: true,
    createdAt: '2026-11-24',
    updatedAt: '2026-11-24',
  },
  {
    id: '75eb2b8b-da28-411d-a3f7-60e482d87db7',
    title: '3D Scanning & Reverse Engineering',
    slug: 'scanning',
    description: 'Optical and laser coordinate scanning, point cloud alignment, mesh clean-up, and reverse CAD.',
    duration: '4 Weeks',
    mode: 'offline',
    fee: 45000,
    syllabus: [],
    isPublished: true,
    createdAt: '2026-11-24',
    updatedAt: '2026-11-24',
  },
  {
    id: '90ccda8a-b29b-46a0-a106-874ed094157d',
    title: 'Prototype — Show & Working',
    slug: 'prototype',
    description: 'Tooling, molds, FRP/carbon composite layup, EV powertrain packaging, and automotive paint.',
    duration: '12 Weeks',
    mode: 'offline',
    fee: 85000,
    syllabus: [],
    isPublished: true,
    createdAt: '2026-11-24',
    updatedAt: '2026-11-24',
  },
];

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="registration-container">
      @if (success()) {
        <!-- SUCCESS SCREEN -->
        <div class="success-card glass-surface reg-pop">
          <div class="success-icon-wrap">
            <svg class="success-check-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <div class="success-badge">Application Received · Season 01</div>
          <h2 class="success-title">Seat Application Confirmed</h2>
          <p class="success-text">
            Thank you, <strong>{{ successName() }}</strong>. Your registration for <strong>{{ successCourse() }}</strong> has been officially logged in our studio admissions portal.
          </p>

          <div class="receipt-box glass-inset">
            <div class="receipt-row">
              <span class="r-label">Reference ID</span>
              <span class="r-val r-code">{{ confirmationRef() }}</span>
            </div>
            <div class="receipt-row">
              <span class="r-label">Selected Course</span>
              <span class="r-val r-highlight">{{ successCourse() }}</span>
            </div>
            <div class="receipt-row">
              <span class="r-label">Batch Slot</span>
              <span class="r-val">{{ successBatch() }}</span>
            </div>
            <div class="receipt-row">
              <span class="r-label">Studio Venue</span>
              <span class="r-val">2NOMADS Transportation Studio · Bhosari, Pune</span>
            </div>
          </div>

          <div class="onboarding-steps">
            <div class="ob-item glass-inset">
              <span class="ob-num">01</span>
              <div>
                <div class="ob-title">Automated Onboarding Dispatch</div>
                <div class="ob-desc">Course syllabus &amp; studio prep details have been sent to your Email &amp; WhatsApp.</div>
              </div>
            </div>
            <div class="ob-item glass-inset">
              <span class="ob-num">02</span>
              <div>
                <div class="ob-title">Bench Allocation Review</div>
                <div class="ob-desc">Our design faculty reviews applicant background and contacts you within 24 hours.</div>
              </div>
            </div>
          </div>

          <div class="success-actions">
            <a
              [href]="'https://wa.me/917385933321?text=Hello%202NOMADS!%20I%20have%20submitted%20application%20(' + confirmationRef() + ')%20for%20' + successCourse() + '.'"
              target="_blank"
              rel="noopener"
              class="btn-wa btn-shimmer">
              <span>Connect with Admissions Desk on WhatsApp →</span>
            </a>

            <div class="sub-actions">
              <button type="button" class="btn-secondary glass-btn" (click)="resetForm()">Register Another Student</button>
              <a routerLink="/" class="btn-secondary glass-btn">Return to Studio Website</a>
            </div>
          </div>
        </div>
      } @else {
        <!-- TWO-COLUMN APPLICATION LAYOUT -->
        <div class="reg-layout">
          <!-- LEFT / MAIN GLASS FORM CARD -->
          <div class="form-card glass-surface">
            <!-- INTERACTIVE STEP NAVIGATOR -->
            <div class="step-bar" role="navigation" aria-label="Application sections">
              <button
                type="button"
                class="step-pill"
                [class.done]="isStepComplete(1)"
                (click)="scrollToSection('reg-step-1')">
                <span class="step-idx">{{ isStepComplete(1) ? '✓' : '01' }}</span>
                <span class="step-name">Program</span>
              </button>
              <span class="step-line" [class.filled]="isStepComplete(1)"></span>
              <button
                type="button"
                class="step-pill"
                [class.done]="isStepComplete(2)"
                (click)="scrollToSection('reg-step-2')">
                <span class="step-idx">{{ isStepComplete(2) ? '✓' : '02' }}</span>
                <span class="step-name">Profile</span>
              </button>
              <span class="step-line" [class.filled]="isStepComplete(2)"></span>
              <button
                type="button"
                class="step-pill"
                [class.done]="isStepComplete(3)"
                (click)="scrollToSection('reg-step-3')">
                <span class="step-idx">{{ isStepComplete(3) ? '✓' : '03' }}</span>
                <span class="step-name">Submit</span>
              </button>
            </div>

            @if (error()) {
              <div class="alert-error reg-pop" role="alert">
                <span class="alert-dot"></span>
                <span>{{ error() }}</span>
              </div>
            }

            <form [formGroup]="regForm" (ngSubmit)="onSubmit()" novalidate>
              <!-- SECTION 1: PROGRAM & SCHEDULE -->
              <div id="reg-step-1" class="form-section">
                <div class="section-header">
                  <span class="section-num">01</span>
                  <div>
                    <h3 class="section-title">Program &amp; Schedule</h3>
                    <p class="section-sub">Choose your academy course and preferred studio timing.</p>
                  </div>
                </div>

                <!-- COURSE SELECTOR -->
                <div class="field-block">
                  <label class="field-label">Select Course</label>
                  <div class="course-grid">
                    @for (c of courses(); track c.id) {
                      <button
                        type="button"
                        class="course-card glass-tile"
                        [class.active]="f['courseId'].value === c.id"
                        [attr.aria-pressed]="f['courseId'].value === c.id"
                        (pointermove)="tilt($event)"
                        (pointerleave)="untilt($event)"
                        (click)="selectCourse(c.id)">
                        <div class="course-card-top">
                          <span class="course-badge">{{ c.duration }}</span>
                          <span class="course-mode">{{ c.mode === 'offline' ? 'Offline Studio' : 'Hybrid' }}</span>
                          <span class="course-check" aria-hidden="true">✓</span>
                        </div>
                        <div class="course-title">{{ c.title }}</div>
                        <div class="course-desc">{{ c.description }}</div>
                      </button>
                    }
                  </div>
                  @if (f['courseId'].touched && f['courseId'].invalid) {
                    <span class="error-msg">Please select a course</span>
                  }
                </div>

                <!-- PREFERRED BATCH -->
                <div class="field-block mt-5">
                  <label class="field-label">Preferred Batch Timing</label>
                  <div class="batch-grid">
                    <button
                      type="button"
                      class="batch-tile glass-tile"
                      [class.active]="f['preferredBatch'].value === 'Weekday Evening (6:30 PM - 10:00 PM)'"
                      [attr.aria-pressed]="f['preferredBatch'].value === 'Weekday Evening (6:30 PM - 10:00 PM)'"
                      (click)="selectBatch('Weekday Evening (6:30 PM - 10:00 PM)')">
                      <span class="batch-radio" aria-hidden="true"></span>
                      <span class="batch-copy">
                        <span class="batch-name">Weekday Evening Batch</span>
                        <span class="batch-time">Monday – Friday · 6:30 PM – 10:00 PM</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      class="batch-tile glass-tile"
                      [class.active]="f['preferredBatch'].value === 'Sunday Intensive (11:00 AM - 8:00 PM)'"
                      [attr.aria-pressed]="f['preferredBatch'].value === 'Sunday Intensive (11:00 AM - 8:00 PM)'"
                      (click)="selectBatch('Sunday Intensive (11:00 AM - 8:00 PM)')">
                      <span class="batch-radio" aria-hidden="true"></span>
                      <span class="batch-copy">
                        <span class="batch-name">Sunday Intensive Batch</span>
                        <span class="batch-time">Every Sunday · 11:00 AM – 8:00 PM</span>
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- SECTION 2: PERSONAL & BACKGROUND -->
              <div id="reg-step-2" class="form-section">
                <div class="section-header">
                  <span class="section-num">02</span>
                  <div>
                    <h3 class="section-title">Candidate Details</h3>
                    <p class="section-sub">Your personal contact details and current background.</p>
                  </div>
                </div>

                <div class="form-grid-2">
                  <div class="field-block">
                    <label class="field-label" for="regFullName">Full Name</label>
                    <input
                      id="regFullName"
                      formControlName="fullName"
                      type="text"
                      autocomplete="name"
                      placeholder="e.g. Siddhant Shelke"
                      class="text-input"
                      [class.input-error]="f['fullName'].touched && f['fullName'].invalid">
                    @if (f['fullName'].touched && f['fullName'].invalid) {
                      <span class="error-msg">Please enter your full name (minimum 2 characters)</span>
                    }
                  </div>

                  <div class="field-block">
                    <label class="field-label" for="regEmail">Email Address</label>
                    <input
                      id="regEmail"
                      formControlName="email"
                      type="email"
                      autocomplete="email"
                      placeholder="name@domain.com"
                      class="text-input"
                      [class.input-error]="f['email'].touched && f['email'].invalid">
                    @if (f['email'].touched && f['email'].invalid) {
                      <span class="error-msg">Valid email address is required</span>
                    }
                  </div>
                </div>

                <div class="form-grid-2 mt-4">
                  <div class="field-block">
                    <label class="field-label" for="regPhone">Phone Number</label>
                    <input
                      id="regPhone"
                      formControlName="phone"
                      type="tel"
                      autocomplete="tel"
                      placeholder="+91 98765 43210"
                      class="text-input"
                      [class.input-error]="f['phone'].touched && f['phone'].invalid">
                    @if (f['phone'].touched && f['phone'].invalid) {
                      <span class="error-msg">Valid phone number is required</span>
                    }
                  </div>

                  <div class="field-block">
                    <div class="flex-between">
                      <label class="field-label" for="regWhatsapp">WhatsApp Number</label>
                      <button type="button" class="btn-copy-phone glass-btn" (click)="copyPhoneToWhatsApp()">
                        Same as phone
                      </button>
                    </div>
                    <input
                      id="regWhatsapp"
                      formControlName="whatsappNumber"
                      type="tel"
                      placeholder="+91 98765 43210"
                      class="text-input">
                  </div>
                </div>

                <div class="form-grid-2 mt-4">
                  <div class="field-block">
                    <label class="field-label" for="regCity">Current City</label>
                    <input
                      id="regCity"
                      formControlName="city"
                      type="text"
                      placeholder="e.g. Pune / Mumbai / International"
                      class="text-input">
                  </div>

                  <div class="field-block">
                    <label class="field-label" for="regPortfolio">Portfolio / Behance / LinkedIn (Optional)</label>
                    <input
                      id="regPortfolio"
                      formControlName="portfolioLink"
                      type="url"
                      placeholder="https://..."
                      class="text-input">
                  </div>
                </div>

                <!-- OCCUPATION SELECTOR -->
                <div class="field-block mt-5">
                  <label class="field-label">Current Profile</label>
                  <div class="pill-selector" role="group" aria-label="Current profile">
                    <button
                      type="button"
                      class="pill-btn glass-btn"
                      [class.active]="f['occupation'].value === 'student'"
                      [attr.aria-pressed]="f['occupation'].value === 'student'"
                      (click)="selectOccupation('student')">
                      Student
                    </button>
                    <button
                      type="button"
                      class="pill-btn glass-btn"
                      [class.active]="f['occupation'].value === 'working'"
                      [attr.aria-pressed]="f['occupation'].value === 'working'"
                      (click)="selectOccupation('working')">
                      Working Professional
                    </button>
                    <button
                      type="button"
                      class="pill-btn glass-btn"
                      [class.active]="f['occupation'].value === 'freelancer'"
                      [attr.aria-pressed]="f['occupation'].value === 'freelancer'"
                      (click)="selectOccupation('freelancer')">
                      Freelancer / Designer
                    </button>
                    <button
                      type="button"
                      class="pill-btn glass-btn"
                      [class.active]="f['occupation'].value === 'other'"
                      [attr.aria-pressed]="f['occupation'].value === 'other'"
                      (click)="selectOccupation('other')">
                      Other Enthusiast
                    </button>
                  </div>
                </div>

                <!-- CONDITIONAL SUB-FIELDS -->
                @if (f['occupation'].value === 'student') {
                  <div class="sub-fields-box glass-inset sub-reveal mt-4">
                    <div class="form-grid-2">
                      <div class="field-block">
                        <label class="field-label" for="regCollege">College / University Name</label>
                        <input
                          id="regCollege"
                          formControlName="collegeName"
                          type="text"
                          placeholder="e.g. Institute of Design, Pune"
                          class="text-input"
                          [class.input-error]="f['collegeName'].touched && f['collegeName'].invalid">
                        @if (f['collegeName'].touched && f['collegeName'].invalid) {
                          <span class="error-msg">College name is required</span>
                        }
                      </div>

                      <div class="field-block">
                        <label class="field-label" for="regDegree">Degree / Branch</label>
                        <input
                          id="regDegree"
                          formControlName="degreeBranch"
                          type="text"
                          placeholder="e.g. B.Des Industrial Design"
                          class="text-input"
                          [class.input-error]="f['degreeBranch'].touched && f['degreeBranch'].invalid">
                        @if (f['degreeBranch'].touched && f['degreeBranch'].invalid) {
                          <span class="error-msg">Degree or department is required</span>
                        }
                      </div>
                    </div>

                    <div class="field-block mt-3">
                      <label class="field-label" for="regYear">Year of Study</label>
                      <select id="regYear" formControlName="yearOfStudy" class="text-input select-input">
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="Final Year">Final Year</option>
                        <option value="Recent Graduate">Recent Graduate</option>
                      </select>
                    </div>
                  </div>
                }

                @if (f['occupation'].value === 'working') {
                  <div class="sub-fields-box glass-inset sub-reveal mt-4">
                    <div class="form-grid-2">
                      <div class="field-block">
                        <label class="field-label" for="regCompany">Company / Studio Name</label>
                        <input
                          id="regCompany"
                          formControlName="companyName"
                          type="text"
                          placeholder="e.g. Tata Motors / Mahindra"
                          class="text-input"
                          [class.input-error]="f['companyName'].touched && f['companyName'].invalid">
                        @if (f['companyName'].touched && f['companyName'].invalid) {
                          <span class="error-msg">Company name is required</span>
                        }
                      </div>

                      <div class="field-block">
                        <label class="field-label" for="regJobTitle">Designation / Role</label>
                        <input
                          id="regJobTitle"
                          formControlName="jobTitle"
                          type="text"
                          placeholder="e.g. CAD Modeller / Product Designer"
                          class="text-input"
                          [class.input-error]="f['jobTitle'].touched && f['jobTitle'].invalid">
                        @if (f['jobTitle'].touched && f['jobTitle'].invalid) {
                          <span class="error-msg">Job title is required</span>
                        }
                      </div>
                    </div>

                    <div class="field-block mt-3">
                      <label class="field-label" for="regExp">Years of Experience</label>
                      <select id="regExp" formControlName="yearsExperience" class="text-input select-input">
                        <option value="0-1 years">0 – 1 years</option>
                        <option value="1-3 years">1 – 3 years</option>
                        <option value="3-5 years">3 – 5 years</option>
                        <option value="5+ years">5+ years</option>
                      </select>
                    </div>
                  </div>
                }

                @if (f['occupation'].value === 'freelancer' || f['occupation'].value === 'other') {
                  <div class="sub-fields-box glass-inset sub-reveal mt-4">
                    <div class="field-block">
                      <label class="field-label" for="regTools">Design Tools Known (Optional)</label>
                      <input
                        id="regTools"
                        formControlName="designTools"
                        type="text"
                        placeholder="e.g. Alias, Blender, Rhino, Photoshop"
                        class="text-input">
                    </div>
                  </div>
                }
              </div>

              <!-- SECTION 3: STATEMENT & SUBMIT -->
              <div id="reg-step-3" class="form-section">
                <div class="section-header">
                  <span class="section-num">03</span>
                  <div>
                    <h3 class="section-title">Statement &amp; Submission</h3>
                    <p class="section-sub">Briefly share your motivation and submit your reservation.</p>
                  </div>
                </div>

                <div class="field-block">
                  <label class="field-label" for="regWhyJoin">Why do you want to join 2NOMADS Academy?</label>
                  <textarea
                    id="regWhyJoin"
                    formControlName="whyJoin"
                    rows="3"
                    placeholder="Tell us what you hope to build, sculpt, or learn, your passion for transportation design, and your career goals..."
                    class="text-input textarea-input"
                    [class.input-error]="f['whyJoin'].touched && f['whyJoin'].invalid"></textarea>
                  @if (f['whyJoin'].touched && f['whyJoin'].invalid) {
                    <span class="error-msg">Please write at least 10 characters explaining your interest</span>
                  }
                </div>

                <div class="field-block mt-4">
                  <label class="field-label" for="regNotes">Special Requests or Accommodation Notes (Optional)</label>
                  <input
                    id="regNotes"
                    formControlName="additionalNotes"
                    type="text"
                    placeholder="e.g. Outstation accommodation in Pune, prior clay tool experience..."
                    class="text-input">
                </div>

                <!-- SUBMIT BUTTON -->
                <div class="submit-wrap mt-8">
                  <button type="submit" class="btn-submit btn-shimmer" [disabled]="loading()">
                    @if (loading()) {
                      <span class="spinner"></span>
                      <span>Submitting Application...</span>
                    } @else {
                      <span>Submit Season 01 Application</span>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="13 6 19 12 13 18"></polyline>
                      </svg>
                    }
                  </button>
                  <div class="privacy-note">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" style="display:inline-block; vertical-align:-1px; margin-right:6px;">
                      <rect x="3" y="11" width="18" height="11" rx="1"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    <span>Reviewed directly by 2NOMADS studio faculty. No third-party sharing.</span>
                  </div>
                </div>
              </div>
            </form>
          </div>

          <!-- RIGHT STICKY LIVE SUMMARY SIDEBAR -->
          <aside class="reg-sidebar">
            <div class="summary-card glass-surface">
              <div class="summary-head">
                <span class="summary-kicker">APPLICATION SUMMARY</span>
                <span class="summary-progress-text">{{ completedStepCount }}/3 READY</span>
              </div>

              <div class="progress-track" aria-hidden="true">
                <div class="progress-fill" [style.width.%]="(completedStepCount / 3) * 100"></div>
              </div>

              <div class="summary-block">
                <span class="summary-label">Selected Track</span>
                @if (selectedCourse; as sc) {
                  <div class="summary-course-title">{{ sc.title }}</div>
                  <div class="summary-tags">
                    <span class="summary-tag">{{ sc.duration }}</span>
                    <span class="summary-tag summary-tag--accent">{{ sc.mode === 'offline' ? 'Offline Studio' : 'Hybrid' }}</span>
                  </div>
                }
              </div>

              <div class="summary-block">
                <span class="summary-label">Batch Schedule</span>
                <div class="summary-val">{{ f['preferredBatch'].value }}</div>
              </div>

              <div class="summary-block">
                <span class="summary-label">Applicant Profile</span>
                <div class="summary-val">
                  {{ f['fullName'].value ? f['fullName'].value + ' · ' : '' }}{{ occupationLabel }}
                </div>
              </div>

              <div class="summary-checklist">
                <div class="check-row" [class.done]="isStepComplete(1)">
                  <span class="check-dot">{{ isStepComplete(1) ? '✓' : '01' }}</span>
                  <span>Course &amp; batch selected</span>
                </div>
                <div class="check-row" [class.done]="isStepComplete(2)">
                  <span class="check-dot">{{ isStepComplete(2) ? '✓' : '02' }}</span>
                  <span>Contact &amp; profile complete</span>
                </div>
                <div class="check-row" [class.done]="isStepComplete(3)">
                  <span class="check-dot">{{ isStepComplete(3) ? '✓' : '03' }}</span>
                  <span>Statement written</span>
                </div>
              </div>

              <div class="summary-help">
                <span class="summary-label">Admissions Help</span>
                <a href="tel:+917385933321" class="help-link">+91 73859 33321</a>
                <a href="tel:+912027128267" class="help-link">020-2712 8267 (Landline)</a>
                <a
                  href="https://wa.me/917385933321?text=Hello%202NOMADS!%20I%20have%20a%20question%20about%20Academy%20admissions."
                  target="_blank"
                  rel="noopener"
                  class="help-wa-pill glass-btn">
                  Chat on WhatsApp →
                </a>
              </div>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      --reg-glass-bg: linear-gradient(145deg, rgba(255, 255, 255, 0.085), rgba(255, 255, 255, 0.02));
      --reg-glass-tile: linear-gradient(155deg, rgba(255, 255, 255, 0.06), rgba(10, 11, 13, 0.72));
      --reg-line: rgba(255, 255, 255, 0.12);
      --reg-accent: #ff4d1c;
    }

    .registration-container {
      width: 100%;
      margin: 0 auto;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #F3F2EE;
    }

    /* Scoped spacing utilities (resists global unlayered * { margin: 0; padding: 0 }) */
    .mt-3 { margin-top: 12px; }
    .mt-4 { margin-top: 16px; }
    .mt-5 { margin-top: 20px; }
    .mt-8 { margin-top: 32px; }

    /* Glass Surfaces */
    .glass-surface {
      background: var(--reg-glass-bg);
      border: 1px solid var(--reg-line);
      border-radius: 24px;
      -webkit-backdrop-filter: blur(20px) saturate(140%);
      backdrop-filter: blur(20px) saturate(140%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 24px 60px rgba(0, 0, 0, 0.45);
    }

    .glass-inset {
      background: rgba(8, 10, 14, 0.56);
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 16px;
      -webkit-backdrop-filter: blur(12px);
      backdrop-filter: blur(12px);
    }

    .glass-tile {
      position: relative;
      background: var(--reg-glass-tile);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      -webkit-backdrop-filter: blur(14px);
      backdrop-filter: blur(14px);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
      text-align: left;
      font-family: inherit;
      color: inherit;
    }

    .glass-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.14);
      -webkit-backdrop-filter: blur(12px);
      backdrop-filter: blur(12px);
      transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
    }
    .glass-btn:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.28);
      transform: translateY(-1px);
    }

    /* Two-column Layout */
    .reg-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 310px;
      gap: 24px;
      align-items: start;
    }

    .form-card {
      padding: 34px 36px 38px;
    }

    /* Interactive Step Progress Bar */
    .step-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      margin-bottom: 32px;
      background: rgba(8, 10, 14, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 9999px;
    }
    .step-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: transparent;
      border: none;
      padding: 4px 8px;
      border-radius: 9999px;
      cursor: pointer;
      color: #8E929B;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      transition: color 0.2s ease, background 0.2s ease;
    }
    .step-pill:hover {
      color: #F3F2EE;
      background: rgba(255, 255, 255, 0.06);
    }
    .step-pill.done {
      color: #F3F2EE;
    }
    .step-idx {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.14);
      font-size: 10px;
      font-weight: 700;
      color: #ff4d1c;
      transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
    }
    .step-pill.done .step-idx {
      background: #ff4d1c;
      border-color: #ff4d1c;
      color: #FFFFFF;
    }
    .step-line {
      flex: 1;
      height: 1px;
      background: rgba(255, 255, 255, 0.1);
      transition: background 0.35s ease;
    }
    .step-line.filled {
      background: linear-gradient(90deg, #ff4d1c, rgba(255, 77, 28, 0.35));
    }

    .form-section {
      scroll-margin-top: 96px;
      padding-bottom: 34px;
      margin-bottom: 34px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .form-section:last-child {
      padding-bottom: 0;
      margin-bottom: 0;
      border-bottom: none;
    }

    .section-header {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      margin-bottom: 22px;
    }
    .section-num {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      font-weight: 700;
      color: #ff4d1c;
      background: rgba(255, 77, 28, 0.12);
      border: 1px solid rgba(255, 77, 28, 0.35);
      padding: 5px 10px;
      border-radius: 8px;
      letter-spacing: 0.1em;
    }
    .section-title {
      font-family: 'Neurial Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif;
      font-size: 20px;
      font-weight: 700;
      color: #F3F2EE;
      margin: 0 0 4px;
      letter-spacing: -0.015em;
    }
    .section-sub {
      font-size: 13px;
      color: #8E929B;
      margin: 0;
    }

    .field-block {
      display: flex;
      flex-direction: column;
    }
    .field-label {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #9BA0AA;
      margin-bottom: 8px;
    }

    .text-input {
      background: rgba(8, 10, 14, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 12px;
      padding: 12px 15px;
      font-size: 14px;
      color: #F3F2EE;
      outline: none;
      transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
      font-family: inherit;
      width: 100%;
      box-sizing: border-box;
    }
    .text-input:hover {
      border-color: rgba(255, 255, 255, 0.22);
    }
    .text-input:focus {
      border-color: #ff4d1c;
      background: rgba(18, 22, 28, 0.85);
      box-shadow: 0 0 0 3px rgba(255, 77, 28, 0.22);
    }
    .text-input::placeholder {
      color: rgba(142, 146, 155, 0.52);
    }
    .input-error {
      border-color: #ef4444 !important;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.16);
    }
    .textarea-input {
      resize: vertical;
      min-height: 96px;
      line-height: 1.55;
    }
    .select-input {
      cursor: pointer;
    }
    .select-input option {
      background: #121418;
      color: #F3F2EE;
    }

    .error-msg {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      color: #fca5a5;
      margin-top: 6px;
    }

    .form-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .flex-between {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .flex-between .field-label {
      margin-bottom: 0;
    }
    .btn-copy-phone {
      color: #ff6b42;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      padding: 4px 10px;
      border-radius: 9999px;
      border-color: rgba(255, 77, 28, 0.35);
      background: rgba(255, 77, 28, 0.1);
    }
    .btn-copy-phone:hover {
      background: rgba(255, 77, 28, 0.22);
      border-color: #ff4d1c;
      color: #FFFFFF;
    }

    /* Course Cards with 3D Tilt + Radial Glare */
    .course-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
      gap: 12px;
    }
    .course-card {
      padding: 16px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
      transition: transform 0.22s ease-out, border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
    }
    .course-card::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      opacity: 0;
      background: radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 255, 255, 0.14), transparent 70%);
      transition: opacity 0.25s ease;
    }
    .course-card:hover {
      border-color: rgba(255, 255, 255, 0.25);
    }
    .course-card:hover::after {
      opacity: 1;
    }
    .course-card.active {
      border-color: #ff4d1c;
      background: linear-gradient(145deg, rgba(255, 77, 28, 0.15), rgba(16, 18, 22, 0.85));
      box-shadow: 0 0 0 1px rgba(255, 77, 28, 0.6), 0 14px 32px rgba(255, 77, 28, 0.16);
    }
    .course-card-top {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 10px;
      width: 100%;
    }
    .course-badge {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 9.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #C4C7CE;
      padding: 3px 8px;
      border-radius: 9999px;
    }
    .course-mode {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 9.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #ff6b42;
      padding: 3px 8px;
      background: rgba(255, 77, 28, 0.1);
      border: 1px solid rgba(255, 77, 28, 0.3);
      border-radius: 9999px;
    }
    .course-check {
      margin-left: auto;
      width: 20px;
      height: 20px;
      border-radius: 9999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: transparent;
      transition: all 0.2s ease;
    }
    .course-card.active .course-check {
      background: #ff4d1c;
      border-color: #ff4d1c;
      color: #FFFFFF;
    }
    .course-title {
      font-family: 'Neurial Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif;
      font-size: 14.5px;
      font-weight: 700;
      color: #F3F2EE;
      line-height: 1.3;
      margin-bottom: 6px;
    }
    .course-desc {
      font-size: 12px;
      line-height: 1.48;
      color: #9BA0AA;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Batch Tiles */
    .batch-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .batch-tile {
      padding: 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 14px;
      transition: transform 0.2s ease, border-color 0.25s ease, background 0.25s ease, box-shadow 0.25s ease;
    }
    .batch-tile:hover {
      border-color: rgba(255, 255, 255, 0.24);
      transform: translateY(-2px);
    }
    .batch-tile.active {
      border-color: #ff4d1c;
      background: linear-gradient(145deg, rgba(255, 77, 28, 0.14), rgba(16, 18, 22, 0.85));
      box-shadow: 0 0 0 1px rgba(255, 77, 28, 0.55), 0 10px 26px rgba(255, 77, 28, 0.14);
    }
    .batch-radio {
      width: 16px;
      height: 16px;
      border-radius: 9999px;
      border: 1.5px solid rgba(255, 255, 255, 0.35);
      flex-shrink: 0;
      transition: all 0.2s ease;
    }
    .batch-tile.active .batch-radio {
      border-color: #ff4d1c;
      background: #ff4d1c;
      box-shadow: inset 0 0 0 3px #121418;
    }
    .batch-copy {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .batch-name {
      font-family: 'Neurial Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif;
      font-size: 14px;
      font-weight: 700;
      color: #F3F2EE;
    }
    .batch-time {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      color: #9BA0AA;
    }

    /* Profile Pills */
    .pill-selector {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .pill-btn {
      color: #C4C7CE;
      padding: 9px 16px;
      border-radius: 9999px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .pill-btn.active {
      background: #ff4d1c;
      border-color: #ff4d1c;
      color: #FFFFFF;
      box-shadow: 0 8px 22px rgba(255, 77, 28, 0.28);
    }

    .sub-fields-box {
      padding: 18px;
    }
    .sub-reveal {
      animation: regPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    /* Shimmer Glass CTA Buttons */
    .submit-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .btn-shimmer {
      position: relative;
      overflow: hidden;
    }
    .btn-shimmer::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(110deg, transparent 35%, rgba(255, 255, 255, 0.42) 50%, transparent 65%);
      transform: translateX(-100%);
    }
    .btn-shimmer:hover:not(:disabled)::before {
      transform: translateX(100%);
      transition: transform 0.7s ease;
    }

    .btn-submit {
      width: 100%;
      background: linear-gradient(135deg, #ff4d1c, #e23e10);
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 9999px;
      padding: 16px 28px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      box-shadow: 0 12px 32px rgba(255, 77, 28, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.25);
      transition: transform 0.22s ease, box-shadow 0.22s ease, filter 0.22s ease;
    }
    .btn-submit:hover:not(:disabled) {
      filter: brightness(1.06);
      transform: translateY(-2px);
      box-shadow: 0 16px 38px rgba(255, 77, 28, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    }
    .btn-submit:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .spinner {
      width: 15px;
      height: 15px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: #ffffff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .privacy-note {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      color: #8E929B;
      text-align: center;
    }

    /* Sticky Glass Summary Sidebar */
    .reg-sidebar {
      position: sticky;
      top: 96px;
    }
    .summary-card {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .summary-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .summary-kicker {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: #8E929B;
    }
    .summary-progress-text {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: #ff4d1c;
    }
    .progress-track {
      width: 100%;
      height: 4px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.08);
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #ff4d1c, #ff8663);
      border-radius: 9999px;
      transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .summary-block {
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .summary-label {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #8E929B;
    }
    .summary-course-title {
      font-family: 'Neurial Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif;
      font-size: 15px;
      font-weight: 700;
      line-height: 1.3;
      color: #F3F2EE;
    }
    .summary-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 2px;
    }
    .summary-tag {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10px;
      padding: 3px 8px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #D7D9DF;
    }
    .summary-tag--accent {
      color: #ff6b42;
      background: rgba(255, 77, 28, 0.1);
      border-color: rgba(255, 77, 28, 0.32);
    }
    .summary-val {
      font-size: 13px;
      line-height: 1.45;
      color: #E2E4E9;
    }

    .summary-checklist {
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .check-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 12.5px;
      color: #8E929B;
      transition: color 0.2s ease;
    }
    .check-row.done {
      color: #F3F2EE;
    }
    .check-dot {
      width: 20px;
      height: 20px;
      border-radius: 9999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 9.5px;
      font-weight: 700;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #8E929B;
      flex-shrink: 0;
    }
    .check-row.done .check-dot {
      background: rgba(34, 197, 94, 0.16);
      border-color: rgba(34, 197, 94, 0.5);
      color: #4ade80;
    }

    .summary-help {
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .help-link {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11.5px;
      color: #D7D9DF;
      text-decoration: none;
      transition: color 0.2s ease;
    }
    .help-link:hover {
      color: #ff4d1c;
    }
    .help-wa-pill {
      margin-top: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 9px 14px;
      border-radius: 9999px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-decoration: none;
      color: #F3F2EE;
    }

    .alert-error {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.4);
      border-radius: 12px;
      padding: 12px 16px;
      color: #fecaca;
      font-size: 13px;
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 24px;
    }
    .alert-dot {
      width: 7px;
      height: 7px;
      border-radius: 9999px;
      background: #ef4444;
      flex-shrink: 0;
    }

    /* Success Card */
    .success-card {
      max-width: 720px;
      margin: 0 auto;
      padding: 48px 40px;
      text-align: center;
    }
    .success-icon-wrap {
      width: 60px;
      height: 60px;
      border-radius: 9999px;
      background: rgba(34, 197, 94, 0.12);
      border: 1px solid rgba(34, 197, 94, 0.4);
      color: #4ade80;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 20px;
      box-shadow: 0 0 32px rgba(34, 197, 94, 0.22);
    }
    .success-badge {
      display: inline-block;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #ff6b42;
      background: rgba(255, 77, 28, 0.1);
      border: 1px solid rgba(255, 77, 28, 0.35);
      padding: 5px 14px;
      border-radius: 9999px;
      margin-bottom: 14px;
    }
    .success-title {
      font-family: 'Neurial Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif;
      font-size: 30px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #F3F2EE;
      margin: 0 0 10px;
    }
    .success-text {
      font-size: 14.5px;
      line-height: 1.6;
      color: #9BA0AA;
      max-width: 540px;
      margin: 0 auto 32px;
    }

    .receipt-box {
      padding: 20px;
      max-width: 540px;
      margin: 0 auto 24px;
      text-align: left;
    }
    .receipt-row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      font-size: 13px;
    }
    .receipt-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .r-label {
      color: #8E929B;
      font-weight: 500;
    }
    .r-val {
      color: #F3F2EE;
      font-weight: 600;
      text-align: right;
    }
    .r-code,
    .r-highlight {
      font-family: 'JetBrains Mono', monospace;
      color: #ff6b42;
    }

    .onboarding-steps {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 540px;
      margin: 0 auto 32px;
      text-align: left;
    }
    .ob-item {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 14px 16px;
    }
    .ob-num {
      font-size: 11px;
      font-weight: 700;
      color: #ff4d1c;
      font-family: 'JetBrains Mono', monospace;
    }
    .ob-title {
      font-size: 13px;
      font-weight: 600;
      color: #F3F2EE;
      margin-bottom: 2px;
    }
    .ob-desc {
      font-size: 12px;
      color: #8E929B;
      line-height: 1.45;
    }

    .success-actions {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      max-width: 540px;
      margin: 0 auto;
    }
    .btn-wa {
      width: 100%;
      background: linear-gradient(135deg, #22c55e, #16a34a);
      color: #FFFFFF;
      text-decoration: none;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 15px 24px;
      border-radius: 9999px;
      text-align: center;
      box-shadow: 0 12px 28px rgba(34, 197, 94, 0.28);
      transition: transform 0.2s ease, filter 0.2s ease;
    }
    .btn-wa:hover {
      transform: translateY(-2px);
      filter: brightness(1.06);
    }
    .sub-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .btn-secondary {
      color: #F3F2EE;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 10px 18px;
      border-radius: 9999px;
      text-decoration: none;
      cursor: pointer;
    }
    .btn-secondary:hover {
      border-color: #ff4d1c;
    }

    .reg-pop {
      animation: regPop 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.15) both;
    }
    @keyframes regPop {
      from { opacity: 0; transform: scale(0.97) translateY(8px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    @media (max-width: 980px) {
      .reg-layout {
        grid-template-columns: 1fr;
      }
      .reg-sidebar {
        position: static;
      }
    }

    @media (max-width: 640px) {
      .form-card, .success-card {
        padding: 24px 18px;
        border-radius: 20px;
      }
      .step-bar {
        padding: 10px 12px;
        gap: 6px;
      }
      .step-name {
        display: none;
      }
      .form-grid-2, .batch-grid {
        grid-template-columns: 1fr;
      }
      .section-title {
        font-size: 18px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .reg-pop,
      .sub-reveal,
      .spinner {
        animation: none !important;
      }
      .course-card,
      .batch-tile,
      .glass-btn,
      .btn-submit,
      .btn-wa,
      .progress-fill {
        transition: none !important;
        transform: none !important;
      }
    }
  `],
})
export class RegistrationComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private analytics = inject(AnalyticsService);
  private route = inject(ActivatedRoute);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private occSub?: Subscription;

  courses = signal<Course[]>(DEFAULT_COURSES);
  loading = signal(false);
  success = signal(false);
  successName = signal('');
  successCourse = signal('');
  successBatch = signal('');
  confirmationRef = signal('');
  error = signal<string | null>(null);

  regForm: FormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    whatsappNumber: [''],
    city: [''],
    courseId: [DEFAULT_COURSES[0].id, Validators.required],
    occupation: ['student', Validators.required],
    collegeName: [''],
    degreeBranch: [''],
    yearOfStudy: ['2nd Year'],
    companyName: [''],
    jobTitle: [''],
    yearsExperience: ['1-3 years'],
    designTools: [''],
    portfolioLink: [''],
    whyJoin: ['', [Validators.required, Validators.minLength(10)]],
    preferredBatch: ['Weekday Evening (6:30 PM - 10:00 PM)', Validators.required],
    additionalNotes: [''],
  });

  get f() {
    return this.regForm.controls;
  }

  get selectedCourse(): Course | undefined {
    const id = this.f['courseId'].value;
    return this.courses().find((c) => c.id === id) || this.courses()[0];
  }

  get occupationLabel(): string {
    const map: Record<string, string> = {
      student: 'Student',
      working: 'Working Professional',
      freelancer: 'Freelancer / Designer',
      other: 'Other Enthusiast',
    };
    return map[this.f['occupation'].value] || 'Applicant';
  }

  get completedStepCount(): number {
    return [1, 2, 3].filter((s) => this.isStepComplete(s as 1 | 2 | 3)).length;
  }

  isStepComplete(step: 1 | 2 | 3): boolean {
    if (step === 1) {
      return this.f['courseId'].valid && this.f['preferredBatch'].valid;
    }
    if (step === 2) {
      const baseValid = this.f['fullName'].valid && this.f['email'].valid && this.f['phone'].valid;
      const occ = this.f['occupation'].value;
      if (occ === 'student') {
        return baseValid && this.f['collegeName'].valid && this.f['degreeBranch'].valid;
      }
      if (occ === 'working') {
        return baseValid && this.f['companyName'].valid && this.f['jobTitle'].valid;
      }
      return baseValid;
    }
    return this.f['whyJoin'].valid;
  }

  ngOnInit(): void {
    this.loadCourses();

    this.occSub = this.f['occupation'].valueChanges.subscribe((occ) => {
      if (occ === 'student') {
        this.f['collegeName'].setValidators([Validators.required]);
        this.f['degreeBranch'].setValidators([Validators.required]);
        this.f['companyName'].clearValidators();
        this.f['jobTitle'].clearValidators();
      } else if (occ === 'working') {
        this.f['companyName'].setValidators([Validators.required]);
        this.f['jobTitle'].setValidators([Validators.required]);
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
    this.f['collegeName'].setValidators([Validators.required]);
    this.f['degreeBranch'].setValidators([Validators.required]);
    this.f['collegeName'].updateValueAndValidity();
    this.f['degreeBranch'].updateValueAndValidity();
  }

  ngOnDestroy(): void {
    this.occSub?.unsubscribe();
  }

  private loadCourses(): void {
    this.api.getCourses().subscribe({
      next: (res) => {
        if (res.success && res.data && res.data.length > 0) {
          const normalized = res.data.map((c) => ({
            ...c,
            title: c.title?.replace(/\bClassic Legend\b/g, 'Classic Legends') || c.title,
            description:
              c.description?.replace(/\bClassic Legend\b/g, 'Classic Legends') || c.description,
          }));
          this.courses.set(normalized);
          const paramCourseId = this.route.snapshot.queryParamMap.get('courseId');
          if (paramCourseId) {
            const found = normalized.find((c) => c.id === paramCourseId || c.slug === paramCourseId);
            if (found) {
              this.regForm.patchValue({ courseId: found.id });
            }
          } else if (!this.regForm.get('courseId')?.value) {
            this.regForm.patchValue({ courseId: normalized[0].id });
          }
        }
      },
      error: () => {
        // Keeps DEFAULT_COURSES
      },
    });
  }

  selectCourse(courseId: string): void {
    this.regForm.patchValue({ courseId });
  }

  selectBatch(preferredBatch: string): void {
    this.regForm.patchValue({ preferredBatch });
  }

  selectOccupation(occupation: string): void {
    this.regForm.patchValue({ occupation });
  }

  scrollToSection(sectionId: string): void {
    if (!this.isBrowser) return;
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Subtle 3D tilt + cursor spotlight glare on mouse pointer. */
  tilt(ev: PointerEvent): void {
    if (ev.pointerType !== 'mouse') return;
    const el = ev.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width;
    const y = (ev.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 6}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  }

  untilt(ev: PointerEvent): void {
    const el = ev.currentTarget as HTMLElement;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  copyPhoneToWhatsApp(): void {
    const ph = this.regForm.get('phone')?.value;
    if (ph) {
      this.regForm.patchValue({ whatsappNumber: ph });
    }
  }

  onSubmit(): void {
    if (this.regForm.invalid) {
      this.regForm.markAllAsTouched();
      this.error.set('Please complete all highlighted required fields below.');
      if (this.isBrowser) {
        setTimeout(() => {
          const target = (document.querySelector('.input-error') || document.querySelector('.alert-error')) as HTMLElement | null;
          target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target?.focus?.({ preventScroll: true });
        }, 40);
      }
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const val = this.regForm.value;
    const selectedCourse = this.courses().find((c) => c.id === val.courseId);

    const payload: StudentRegistrationPayload = {
      fullName: val.fullName,
      email: val.email,
      phone: val.phone,
      whatsappNumber: val.whatsappNumber || null,
      courseId: val.courseId,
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
          this.successCourse.set(selectedCourse?.title || 'Selected Course');
          this.successBatch.set(val.preferredBatch);
          this.analytics.trackCourseRegistration(
            selectedCourse?.title || 'Selected Course',
            val.preferredBatch
          );
          const randNum = Math.floor(1000 + Math.random() * 9000);
          this.confirmationRef.set(`2NOMADS-S01-${randNum}`);
          if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'smooth' });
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
      courseId: this.courses()[0]?.id,
      occupation: 'student',
      yearOfStudy: '2nd Year',
      yearsExperience: '1-3 years',
      preferredBatch: 'Weekday Evening (6:30 PM - 10:00 PM)',
    });
    if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
