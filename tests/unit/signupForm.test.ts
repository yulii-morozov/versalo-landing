// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mountSignupForm } from '../../src/ui/signupForm';
import type { LeadService } from '../../src/services/leadService';

function setup(service: LeadService) {
  document.body.innerHTML = `
    <form id="f" novalidate>
      <input id="name" name="name" />
      <p id="name-error"></p>
      <input id="email" name="email" />
      <p id="email-error"></p>
      <button type="submit">Go</button>
      <p data-form-error></p>
    </form>
    <div id="ok" hidden><p id="ok-text"></p></div>`;
  const form = document.getElementById('f') as HTMLFormElement;
  const onLead = vi.fn();
  mountSignupForm({
    form,
    success: document.getElementById('ok') as HTMLElement,
    successText: document.getElementById('ok-text') as HTMLElement,
    service,
    onLead,
  });
  const fill = (name: string, email: string) => {
    (form.elements.namedItem('name') as HTMLInputElement).value = name;
    (form.elements.namedItem('email') as HTMLInputElement).value = email;
  };
  const submit = () => form.dispatchEvent(new Event('submit', { cancelable: true }));
  return { form, onLead, fill, submit };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('signup form', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('does not fire generate_lead when the lead service fails', async () => {
    const { onLead, fill, submit } = setup({ submit: vi.fn().mockRejectedValue(new Error('500')) });
    fill('Anna', 'anna@store.com');
    submit();
    await flush();
    expect(onLead).not.toHaveBeenCalled();
    expect(document.querySelector('[data-form-error]')?.textContent).not.toBe('');
  });

  it('fires once for a rapid double submit while the request is in flight', async () => {
    let resolve!: () => void;
    const submitLead = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const { onLead, fill, submit } = setup({ submit: submitLead });
    fill('Anna', 'anna@store.com');
    submit();
    submit();
    resolve();
    await flush();
    submit();
    await flush();
    expect(submitLead).toHaveBeenCalledTimes(1);
    expect(onLead).toHaveBeenCalledTimes(1);
  });

  it('does not fire for an invisible-only name', async () => {
    const { onLead, fill, submit } = setup({ submit: vi.fn().mockResolvedValue(undefined) });
    fill('\u200B', 'anna@store.com');
    submit();
    await flush();
    expect(onLead).not.toHaveBeenCalled();
  });

  it('does not fire for an email with markup', async () => {
    const { onLead, fill, submit } = setup({ submit: vi.fn().mockResolvedValue(undefined) });
    fill('Anna', 'anna@store.com<script>');
    submit();
    await flush();
    expect(onLead).not.toHaveBeenCalled();
  });

  it('renders the name as text, never as HTML', async () => {
    const { fill, submit } = setup({ submit: vi.fn().mockResolvedValue(undefined) });
    fill('<img src=x onerror=alert(1)>', 'anna@store.com');
    submit();
    await flush();
    expect(document.querySelector('#ok-text img')).toBeNull();
    expect(document.getElementById('ok-text')?.textContent).toContain('<img');
  });
});
