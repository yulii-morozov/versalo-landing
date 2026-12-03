import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackLead } from '../../src/services/analytics';
import { createLeadService, DemoLeadService, HttpLeadService } from '../../src/services/leadService';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('trackLead', () => {
  it('pushes exactly the required event', () => {
    vi.stubGlobal('window', {});
    trackLead();
    expect((globalThis as any).window.dataLayer).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
  });

  it('keeps existing dataLayer entries', () => {
    vi.stubGlobal('window', { dataLayer: [{ event: 'gtm.js' }] });
    trackLead();
    expect((globalThis as any).window.dataLayer).toHaveLength(2);
  });
});

describe('createLeadService', () => {
  it('uses the demo service without an endpoint', () => {
    expect(createLeadService(undefined)).toBeInstanceOf(DemoLeadService);
  });

  it('uses the HTTP service with an endpoint', () => {
    expect(createLeadService('/api/leads')).toBeInstanceOf(HttpLeadService);
  });
});

describe('HttpLeadService', () => {
  it('posts JSON to the endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 201 });
    vi.stubGlobal('fetch', fetchMock);
    await new HttpLeadService('/api/leads').submit({ name: 'Anna', email: 'anna@store.com' });
    expect(fetchMock).toHaveBeenCalledWith('/api/leads', expect.objectContaining({ method: 'POST', body: '{"name":"Anna","email":"anna@store.com"}' }));
  });

  it('throws on a failed response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await expect(new HttpLeadService('/api/leads').submit({ name: 'A', email: 'a@b.co' })).rejects.toThrow('500');
  });
});

describe('HttpLeadService timeout', () => {
  it('passes an abort signal so a hung endpoint cannot block the form forever', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 201 });
    vi.stubGlobal('fetch', fetchMock);
    await new HttpLeadService('/api/leads').submit({ name: 'Anna', email: 'anna@store.com' });
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });
});
