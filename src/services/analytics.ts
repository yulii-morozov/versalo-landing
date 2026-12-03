export function trackLead(): void {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({event: "generate_lead", plan: "starter"});
}
