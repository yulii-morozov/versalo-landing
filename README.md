# Versalo landing page

One-page landing for Versalo (a fictional product that translates Shopify stores into 30 languages). Built with Astro as a static page and deployed to GitHub Pages by GitHub Actions.

## Run

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # static output in dist/
npm run preview      # serve dist/ on :4321
npm test             # unit tests (Vitest)
npm run test:e2e     # browser tests against the preview server (needs Chrome)
npm run check        # TypeScript
npm run og           # regenerate public/og.png
```

Node 20+. On push to `main`, `.github/workflows/deploy.yml` builds the site with Node 22 and publishes it to GitHub Pages. `site` and `base` (used for the canonical URL and `og:image`) are derived from `GITHUB_REPOSITORY`, or set with `SITE_URL` / `BASE_PATH`.

## Architecture

```
src/
  config/site.ts          site-wide settings and SEO copy
  content/landing.ts      all page copy and the Starter plan data
  domain/lead.ts          lead model and validation (pure functions, no DOM)
  services/analytics.ts   dataLayer event: generate_lead
  services/leadService.ts LeadService interface: Demo (no backend) and Http (POST JSON)
  ui/signupForm.ts        form controller: binds DOM to domain + services
  components/*.astro      Header, Hero, Benefits, Pricing, PriceCard, SignupForm, Seo, Footer
  layouts/Base.astro      HTML shell, <head>, dataLayer init
  pages/index.astro       composes the page from components
  styles/global.css       styles, inlined into <head> at build time
tests/
  unit/                   validation, analytics event, lead service, form controller (happy-dom)
  e2e/landing.test.mjs    real Chrome at 390px: head tags, form errors, success, dataLayer, overflow, first screen, no-JS
docs/AUDIT.md             live URL audit: findings, fixes, what GitHub Pages cannot do
```

Dependencies point one way: `pages → components → ui → services / domain → config / content`. The domain layer has no DOM or network code, so it can be unit-tested and reused on a server. The form talks to a `LeadService` interface. Today it uses `DemoLeadService`, because the task has no backend. Setting `PUBLIC_LEAD_ENDPOINT` switches it to `HttpLeadService` without changing the UI.

## Requirements checklist

| Requirement | Where |
|---|---|
| Headline "Sell in 30 languages by Friday" | `content/landing.ts` → `Hero.astro` |
| 3 benefit blocks | `content/landing.ts` → `Benefits.astro` |
| Pricing card Starter $19/month | `starterPlan` → `PriceCard.astro` |
| Name + email form, errors next to fields, success without reload | `SignupForm.astro`, `ui/signupForm.ts`, `domain/lead.ts` |
| `window.dataLayer.push({event: "generate_lead", plan: "starter"})` on success only | `services/analytics.ts` |
| Title, meta description, OG title/description/image, canonical | `components/Seo.astro` |
| 390px, no horizontal scroll | mobile-first CSS, checked in e2e |
| PageSpeed mobile 90+ | no JS framework, CSS inlined, system fonts, no images above the fold. Local Lighthouse mobile: 100/100/100/100 |

## Decisions

- **No web fonts or hero image.** The LCP element is hero text, so it paints on first render.
- **CSS inlined into the HTML.** One request for the whole page; no render-blocking stylesheet.
- **The lead event fires only after the lead is accepted.** It does not fire on click or on an invalid submit, and it fires once even after a double submit. Otherwise ad platforms count clicks as leads.
- **Validation runs on submit, then live while the user fixes a field.** Errors appear next to each field with `aria-invalid` and `aria-describedby`, and focus moves to the first invalid field.
- **The name in the success message is set with `textContent`, never `innerHTML`.** A name like `<img onerror=...>` is shown as text. The e2e test checks this.
- **Price on the first screen.** At 390×664 (a phone minus browser bars) the CTA and "Starter $19/month" are visible without scrolling; a browser test enforces it.
- **No fake social proof.** The product is fictional, so there are no invented reviews, logos or customer counts.
