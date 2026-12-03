import { fieldValidators, validateLead, type LeadField, type LeadErrors } from '../domain/lead';
import type { LeadService } from '../services/leadService';

interface SignupFormOptions {
  form: HTMLFormElement;
  success: HTMLElement;
  successText: HTMLElement;
  service: LeadService;
  onLead: () => void;
}

const GENERIC_ERROR = 'Something went wrong. Please try again.';

export function mountSignupForm({ form, success, successText, service, onLead }: SignupFormOptions): void {
  const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const formError = form.querySelector<HTMLElement>('[data-form-error]');
  const fields = Object.keys(fieldValidators) as LeadField[];
  let state: 'idle' | 'sending' | 'done' = 'idle';

  const input = (field: LeadField) => form.elements.namedItem(field) as HTMLInputElement;

  function showError(field: LeadField, message = '') {
    const el = input(field);
    const error = document.getElementById(`${el.id}-error`);
    if (error) error.textContent = message;
    el.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function showErrors(errors: LeadErrors) {
    fields.forEach((field) => showError(field, errors[field]));
  }

  fields.forEach((field) => {
    input(field).addEventListener('input', () => {
      if (input(field).getAttribute('aria-invalid') === 'true') showError(field, fieldValidators[field](input(field).value));
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (state !== 'idle') return;
    if (formError) formError.textContent = '';

    const result = validateLead({ name: input('name').value, email: input('email').value });
    if (!result.ok) {
      showErrors(result.errors);
      const first = fields.find((field) => result.errors[field]);
      if (first) input(first).focus();
      return;
    }
    showErrors({});

    state = 'sending';
    if (submitButton) submitButton.disabled = true;
    try {
      await service.submit(result.lead);
    } catch {
      state = 'idle';
      if (submitButton) submitButton.disabled = false;
      if (formError) formError.textContent = GENERIC_ERROR;
      return;
    }

    state = 'done';
    onLead();
    successText.textContent = `Thanks, ${result.lead.name}. We sent your setup link to ${result.lead.email}.`;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
}
