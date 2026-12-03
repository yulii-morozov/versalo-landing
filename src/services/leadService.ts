import type { LeadInput } from '../domain/lead';

export interface LeadService {
  submit(lead: LeadInput): Promise<void>;
}

export class DemoLeadService implements LeadService {
  async submit(_lead: LeadInput): Promise<void> {}
}

export class HttpLeadService implements LeadService {
  constructor(
    private readonly endpoint: string,
    private readonly timeoutMs = 10000,
  ) {}

  async submit(lead: LeadInput): Promise<void> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!response.ok) throw new Error(`Lead submit failed with ${response.status}`);
  }
}

export function createLeadService(endpoint: string | undefined): LeadService {
  return endpoint ? new HttpLeadService(endpoint) : new DemoLeadService();
}
