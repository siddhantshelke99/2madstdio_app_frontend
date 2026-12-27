import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Shared checks for the public forms. Each validator returns `{ message }`, the text shown
 * under the field, so every form words the same mistake the same way.
 */

// Mirrors the backend's email rule, so an address accepted here is not refused on submit.
const EMAIL = /^(?!\.)(?!.*\.\.)[A-Z0-9_'+\-.]*[A-Z0-9_+-]@([A-Z0-9][A-Z0-9-]*\.)+[A-Z]{2,}$/i;
const URL = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?([/?#]\S*)?$/i;
const PERSON_NAME = /^\p{L}[\p{L}\p{M}\s.'’-]*$/u;
/** The backend refuses longer phone values. */
const PHONE_MAX_LENGTH = 20;

const text = (control: AbstractControl): string => String(control.value ?? '').trim();
const fail = (message: string): ValidationErrors => ({ message });

/** Required text; spaces alone do not count. */
export function requiredText(message: string, minLength = 1, shortMessage = message): ValidatorFn {
  return (control) => {
    const value = text(control);
    if (!value) return fail(message);
    return value.length < minLength ? fail(shortMessage) : null;
  };
}

export function personName(): ValidatorFn {
  return (control) => {
    const value = text(control);
    if (!value) return fail('Enter your full name');
    if (!PERSON_NAME.test(value)) return fail('Use letters only in your name');
    return value.length < 2 ? fail('Enter your full name') : null;
  };
}

export function emailAddress(): ValidatorFn {
  return (control) => {
    const value = text(control);
    if (!value) return fail('Enter your email address');
    return EMAIL.test(value) ? null : fail('Enter a valid email address');
  };
}

/**
 * Indian mobile numbers (10 digits starting 6 to 9, with or without +91 or 0), or any
 * international number written with its + country code. `landline` also allows Indian
 * landlines written with their STD code, such as 020 2712 8267.
 */
export function phoneNumber(options: { landline?: boolean } = {}): ValidatorFn {
  return (control) => {
    const value = text(control);
    if (!value) return fail('Enter your mobile number');
    if (!/^\+?[\d\s().-]+$/.test(value)) return fail('Use digits only in the number');
    if (value.length > PHONE_MAX_LENGTH) return fail('This number is too long');

    const digits = value.replace(/\D/g, '');
    if (value.startsWith('+') && !digits.startsWith('91')) {
      return /^[1-9]\d{7,14}$/.test(digits) ? null : fail('Check the number and country code');
    }

    const local = digits.length > 10 ? digits.replace(/^(91|0)/, '') : digits;
    const isMobile = /^[6-9]\d{9}$/.test(local) && !/^(\d)\1{9}$/.test(local);
    const isLandline = !!options.landline && /^0[1-8]\d{9}$/.test(digits);
    return isMobile || isLandline
      ? null
      : fail('Enter 10 digits, or + and country code');
  };
}

/**
 * Optional WhatsApp number. No country code is asked for or checked: the backend adds 91 to a
 * plain 10-digit number before sending. A number copied with its code is still accepted.
 */
export function whatsappNumber(): ValidatorFn {
  return (control) => {
    const value = text(control);
    if (!value) return null;
    const digits = value.replace(/\D/g, '');
    const minDigits = value.startsWith('+') ? 8 : 10;
    const valid = /^\+?[\d\s().-]+$/.test(value) && digits.length >= minDigits && digits.length <= 15;
    return valid ? null : fail('Enter a 10-digit WhatsApp number');
  };
}

export function optionalUrl(): ValidatorFn {
  return (control) => {
    const value = text(control);
    return !value || URL.test(value) ? null : fail('Enter a valid web link');
  };
}

/** The message to show under a field, or an empty string while there is nothing to report. */
export function fieldError(control: AbstractControl, show = control.touched): string {
  return show ? (control.errors?.['message'] ?? '') : '';
}
