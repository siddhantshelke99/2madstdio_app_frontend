import { Component, ElementRef, OnInit, OnDestroy, computed, inject, signal, PLATFORM_ID } from '@angular/core';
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
  templateUrl: './registration.component.html',
  styleUrls: ['../../pages/page.css', './registration.component.css'],
})
export class RegistrationComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private analytics = inject(AnalyticsService);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly subs = new Subscription();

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
      time: 'Monday to Friday, 6:30 to 10 pm',
    },
    {
      value: 'Sunday Intensive (11:00 AM - 8:00 PM)',
      name: 'Sunday intensive',
      time: 'Every Sunday, 11 am to 8 pm',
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

  /** Share of the required answers given so far, from 0 to 1. */
  private answered = signal(0);
  /** How much of the scooter drawing is finished. The front is always painted, so the idea reads at once. */
  painted = computed(() => (this.success() ? 100 : 44 + 38 * this.answered()));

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

  private countAnswered(): number {
    const byOccupation: Record<string, string[]> = {
      student: ['collegeName', 'degreeBranch'],
      working: ['companyName', 'jobTitle'],
    };
    const required = ['fullName', 'email', 'phone', 'whyJoin', ...(byOccupation[this.f['occupation'].value] ?? [])];
    return required.filter((name) => this.f[name].valid).length / required.length;
  }

  isStepComplete(step: 1 | 2): boolean {
    return this.stepFields[step].every((name) => this.f[name].valid);
  }

  ngOnInit(): void {
    this.loadCourse();

    this.subs.add(this.f['occupation'].valueChanges.subscribe((occ) => {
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
      // New questions start clean, even if the previous ones were already checked
      ['collegeName', 'degreeBranch', 'companyName', 'jobTitle'].forEach((name) => this.f[name].markAsUntouched());
      this.f['collegeName'].updateValueAndValidity();
      this.f['degreeBranch'].updateValueAndValidity();
      this.f['companyName'].updateValueAndValidity();
      this.f['jobTitle'].updateValueAndValidity();
    }));

    // Initialize validators for default 'student'
    this.f['collegeName'].setValidators(requiredText('Enter your college or university'));
    this.f['degreeBranch'].setValidators(requiredText('Enter your degree and branch'));
    this.f['collegeName'].updateValueAndValidity();
    this.f['degreeBranch'].updateValueAndValidity();

    this.subs.add(this.regForm.valueChanges.subscribe(() => this.answered.set(this.countAnswered())));
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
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
