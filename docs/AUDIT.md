# Live URL audit

This audit covers https://yulii-morozov.github.io/versalo-landing/ on 3 December 2026. It used Lighthouse 12 (mobile) and `tests/e2e/landing.test.mjs` run against the live URL.

Lighthouse: Performance 100, Accessibility 100, Best Practices 100, SEO 100. Everything below was found despite those scores.

| # | Finding | Impact | Fix | Status |
|---|---|---|---|---|
| 1 | With JavaScript off, the form submitted as GET, so the URL became `/?name=Anna&email=anna%40store.com` | The email ends up in browser history, server and CDN logs, analytics `page_location` and the Referer header (PII leak) | `method="post"` on the form and a `<noscript>` notice. A browser test with JS disabled now asserts that no PII appears in the URL | fixed |
| 2 | The email check accepted `anna@store.com<script>` and `an<b>na@store.com` | Invalid leads fire `generate_lead` and would reach a CRM | Stricter pattern: RFC atext local part, LDH domain labels, alphabetic TLD | fixed |
| 3 | A name made only of zero-width characters passed as "filled in" | `generate_lead` fires for an effectively empty name | Strip invisible characters before validating, and reject control characters | fixed |
| 4 | `HttpLeadService` had no timeout | A hung endpoint leaves the button disabled forever | `AbortSignal.timeout(10000)`. A timeout shows a retry message and fires no event | fixed |
| 5 | No sitemap | Slower discovery once more pages exist | `/sitemap.xml` built from the site URL | fixed |
| 6 | LCP element was the 4-line lead paragraph (1.0s on throttled mobile) | It pushes the CTA down | Shorter lead (3 lines at 390px) | fixed |
| 7 | No CSP, X-Frame-Options or COOP headers (Lighthouse informational) | Defence in depth against XSS and clickjacking | GitHub Pages cannot set headers. On Cloudflare Pages or Netlify, add them with `_headers`. Astro's `experimental.csp` works here (tested), but it was left off: a strict hash-based CSP would also block GTM or any checker that injects scripts | documented |
| 8 | `Cache-Control: max-age=600` on `og.png` and `favicon.svg` | Repeat visits re-validate static assets | Not configurable on GitHub Pages. With `_headers`: `Cache-Control: public, max-age=31536000, immutable` for hashed assets | documented |
| 9 | `robots.txt` returns 404 | Harmless (crawlers treat 404 as allow-all) | A project site cannot serve the root `robots.txt`. It needs a user-site repo or a custom domain | documented |
| 10 | Two long tasks: 142 ms unattributable (browser start) and 79 ms HTML parse | None: TBT is 0 ms | No action | n/a |
