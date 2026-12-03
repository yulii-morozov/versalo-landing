/// <reference types="astro/client" />
interface ImportMetaEnv {
  readonly PUBLIC_LEAD_ENDPOINT?: string;
}
interface Window {
  dataLayer: Record<string, unknown>[];
}
