import { FormControl, ValidatorFn } from '@angular/forms';
import { emailAddress, optionalUrl, personName, phoneNumber, requiredText, whatsappNumber } from './form-validators';

const ok = (validator: ValidatorFn, value: string | null) => validator(new FormControl(value)) === null;

describe('form validators', () => {
  it.each(['9876543210', '+91 98765 43210', '919876543210', '098765 43210', '(98765) 43210', '+44 7911 123456', '+1 415-555-0132', '+971501234567'])(
    'accepts mobile number %s',
    (value) => expect(ok(phoneNumber(), value)).toBe(true)
  );

  it.each(['', '   ', '12345', '1234567890', '98765432101', '987654321', 'abcdefghij', '98765abcde', '9999999999', '+91 12345 67890', '+44 12', '----------', '020 2712 8267', '+1 (415) 555 - 0132 99'])(
    'rejects mobile number "%s"',
    (value) => expect(ok(phoneNumber(), value)).toBe(false)
  );

  it('checks WhatsApp numbers without a country code rule', () => {
    for (const value of ['', '9876543210', '98765 43210', '4155550132', '+91 98765 43210', '+44 7911 123456']) {
      expect(ok(whatsappNumber(), value)).toBe(true);
    }
    for (const value of ['123', '987654321', 'abcdefghij', '98765abcde']) expect(ok(whatsappNumber(), value)).toBe(false);
  });

  it('allows landlines only when asked', () => {
    expect(ok(phoneNumber({ landline: true }), '020 2712 8267')).toBe(true);
    expect(ok(phoneNumber({ landline: true }), '12345')).toBe(false);
  });

  it.each(['name@example.com', ' first.last+tag@studio.co.in '])('accepts email "%s"', (value) =>
    expect(ok(emailAddress(), value)).toBe(true)
  );

  it.each(['', 'name', 'name@', 'name@gmail', 'name@gmail..com', 'a..b@gmail.com', 'na me@gmail.com', '@gmail.com'])(
    'rejects email "%s"',
    (value) => expect(ok(emailAddress(), value)).toBe(false)
  );

  it('checks names, links and required text', () => {
    for (const name of ['Asha Rao', "D'Souza", 'आशा राव', 'R. Don']) expect(ok(personName(), name)).toBe(true);
    for (const name of ['', '  ', 'A', '12345', 'Asha1']) expect(ok(personName(), name)).toBe(false);
    for (const url of ['', 'behance.net/me', 'https://www.linkedin.com/in/me?x=1']) expect(ok(optionalUrl(), url)).toBe(true);
    for (const url of ['none', 'http://', 'my site.com']) expect(ok(optionalUrl(), url)).toBe(false);
    expect(ok(requiredText('x'), '   ')).toBe(false);
    expect(ok(requiredText('x', 10), '         a')).toBe(false);
    expect(ok(requiredText('x', 10), 'long enough')).toBe(true);
  });
});
