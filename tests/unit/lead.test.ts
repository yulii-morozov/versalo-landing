import { describe, expect, it } from 'vitest';
import { messages, validateEmail, validateLead, validateName } from '../../src/domain/lead';

describe('validateName', () => {
  it.each(['', '   ', '\t\n'])('rejects empty %j', (value) => {
    expect(validateName(value)).toBe(messages.nameRequired);
  });

  it('rejects names over 100 characters', () => {
    expect(validateName('a'.repeat(101))).toBe(messages.nameTooLong);
  });

  it('accepts a normal name', () => {
    expect(validateName(' Anna ')).toBeUndefined();
  });
});

describe('validateEmail', () => {
  it('requires a value', () => {
    expect(validateEmail('  ')).toBe(messages.emailRequired);
  });

  it.each(['anna', 'anna@', 'anna@store', '@store.com', 'anna store@x.com', 'anna@store.c', `${'a'.repeat(250)}@x.com`])(
    'rejects %j',
    (value) => {
      expect(validateEmail(value)).toBe(messages.emailInvalid);
    },
  );

  it.each(['anna@store.com', 'a.b+shop@sub.store.co.uk', ' anna@store.com '])('accepts %j', (value) => {
    expect(validateEmail(value)).toBeUndefined();
  });
});

describe('validateLead', () => {
  it('returns every field error at once', () => {
    const result = validateLead({ name: '', email: 'bad' });
    expect(result).toEqual({ ok: false, errors: { name: messages.nameRequired, email: messages.emailInvalid } });
  });

  it('returns a trimmed lead when valid', () => {
    expect(validateLead({ name: ' Anna ', email: ' anna@store.com ' })).toEqual({
      ok: true,
      lead: { name: 'Anna', email: 'anna@store.com' },
    });
  });
});
