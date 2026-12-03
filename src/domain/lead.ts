export interface LeadInput {
  name: string;
  email: string;
}

export type LeadField = keyof LeadInput;
export type LeadErrors = Partial<Record<LeadField, string>>;

export type ValidationResult =
  | { ok: true; lead: LeadInput }
  | { ok: false; errors: LeadErrors };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_NAME = 100;
const MAX_EMAIL = 254;

export const messages = {
  nameRequired: 'Please enter your name.',
  nameTooLong: `Please keep your name under ${MAX_NAME} characters.`,
  emailRequired: 'Please enter your email.',
  emailInvalid: 'Please enter a valid email, like you@store.com.',
} as const;

export function validateName(raw: string): string | undefined {
  const value = raw.trim();
  if (value === '') return messages.nameRequired;
  if (value.length > MAX_NAME) return messages.nameTooLong;
  return undefined;
}

export function validateEmail(raw: string): string | undefined {
  const value = raw.trim();
  if (value === '') return messages.emailRequired;
  if (value.length > MAX_EMAIL || !EMAIL_PATTERN.test(value)) return messages.emailInvalid;
  return undefined;
}

export const fieldValidators: Record<LeadField, (raw: string) => string | undefined> = {
  name: validateName,
  email: validateEmail,
};

export function validateLead(input: LeadInput): ValidationResult {
  const errors: LeadErrors = {};
  for (const field of Object.keys(fieldValidators) as LeadField[]) {
    const error = fieldValidators[field](input[field]);
    if (error) errors[field] = error;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, lead: { name: input.name.trim(), email: input.email.trim() } };
}
