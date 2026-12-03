import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const url = process.argv[2] ?? 'http://localhost:4321/';
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];

async function check(name, fn) {
  try {
    await fn();
    results.push(`PASS  ${name}`);
  } catch (error) {
    results.push(`FAIL  ${name}: ${error.message}`);
  }
}

const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
page.on('pageerror', (err) => consoleErrors.push(err.message));
await page.goto(url, { waitUntil: 'load' });

const leads = () => page.evaluate(() => (window.dataLayer || []).filter((e) => e.event === 'generate_lead'));
const navigations = [];
page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) navigations.push(frame.url()); });

await check('headline is exact', async () => {
  assert.equal((await page.locator('h1').innerText()).trim(), 'Sell in 30 languages by Friday');
  assert.equal(await page.locator('h1').count(), 1);
});

await check('head tags present and absolute', async () => {
  const get = (sel, attr) => page.locator(sel).first().getAttribute(attr);
  assert.ok((await page.title()).length > 10);
  assert.ok(await get('meta[name="description"]', 'content'));
  assert.ok(await get('meta[property="og:title"]', 'content'));
  assert.ok(await get('meta[property="og:description"]', 'content'));
  for (const [sel, attr] of [['meta[property="og:image"]', 'content'], ['link[rel="canonical"]', 'href']]) {
    const value = await get(sel, attr);
    assert.match(value, /^https?:\/\//, `${sel} must be absolute`);
  }
});

await check('og:image is reachable', async () => {
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  const res = await page.request.get(og);
  assert.equal(res.status(), 200);
  assert.match(res.headers()['content-type'], /image\/png/);
});

await check('pricing card shows Starter $19/month', async () => {
  const text = await page.locator('.price-card').innerText();
  assert.match(text, /Starter/i);
  assert.match(text, /\$19\s*\/month/);
});

await check('styles are applied', async () => {
  const bg = await page.locator('.hero .btn').first().evaluate((el) => getComputedStyle(el).backgroundColor);
  assert.equal(bg, 'rgb(194, 65, 12)', `CTA background is ${bg}`);
});

await check('three benefit blocks', async () => {
  assert.equal(await page.locator('.benefits .card').count(), 3);
});

await check('no horizontal scroll at 390px', async () => {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
  assert.ok(scrollWidth <= clientWidth, `scrollWidth ${scrollWidth} > clientWidth ${clientWidth}`);
});

await check('empty submit shows both errors next to fields, no event', async () => {
  await page.click('#signup-form button[type=submit]');
  assert.match(await page.locator('#name-error').innerText(), /name/i);
  assert.match(await page.locator('#email-error').innerText(), /email/i);
  assert.equal(await page.locator('#name').getAttribute('aria-invalid'), 'true');
  assert.equal((await leads()).length, 0);
});

await check('whitespace-only name is rejected', async () => {
  await page.fill('#name', '   ');
  await page.fill('#email', 'anna@store.com');
  await page.click('#signup-form button[type=submit]');
  assert.match(await page.locator('#name-error').innerText(), /name/i);
  assert.equal(await page.locator('#email-error').innerText(), '');
  assert.equal((await leads()).length, 0);
});

for (const bad of ['anna', 'anna@', 'anna@store', 'anna store@x.com', '@store.com']) {
  await check(`invalid email "${bad}" is rejected`, async () => {
    await page.fill('#name', 'Anna');
    await page.fill('#email', bad);
    await page.click('#signup-form button[type=submit]');
    assert.match(await page.locator('#email-error').innerText(), /valid/i);
    assert.equal((await leads()).length, 0);
  });
}

await check('valid submit: success, exact dataLayer event once, no reload', async () => {
  const before = navigations.length;
  await page.fill('#name', '<img src=x onerror=alert(1)>');
  await page.fill('#email', 'anna@store.com');
  await page.click('#signup-form button[type=submit]');
  await page.locator('#signup-success').waitFor({ state: 'visible' });
  assert.equal(navigations.length, before, 'page navigated');
  assert.deepEqual(await leads(), [{ event: 'generate_lead', plan: 'starter' }]);
  assert.equal(await page.locator('#signup-success img').count(), 0, 'name rendered as HTML');
  assert.ok(await page.locator('#signup-form').isHidden());
});

await check('double submit does not push twice', async () => {
  await page.evaluate(() => document.getElementById('signup-form').dispatchEvent(new Event('submit', { cancelable: true })));
  assert.equal((await leads()).length, 1);
});

await check('no console errors', async () => {
  assert.deepEqual(consoleErrors, []);
});

await check('first screen on a 390px phone shows the CTA and the price', async () => {
  const phone = await browser.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true });
  const p = await phone.newPage();
  await p.goto(url, { waitUntil: 'load' });
  const cta = await p.locator('.hero .btn').boundingBox();
  const price = await p.locator('.hero__note').boundingBox();
  assert.ok(cta && cta.y + cta.height <= 664, `CTA below the fold at ${cta?.y}`);
  assert.ok(price && price.y + price.height <= 664, `price below the fold at ${price?.y}`);
  assert.match(await p.locator('.hero__note').innerText(), /\$19\/month/);
  await phone.close();
});

await check('without JavaScript the form never puts the email in the URL', async () => {
  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const p = await noJs.newPage();
  await p.goto(url, { waitUntil: 'load' });
  await p.fill('#name', 'Anna');
  await p.fill('#email', 'anna@store.com');
  await Promise.all([p.waitForLoadState('load'), p.click('#signup-form button[type=submit]')]);
  await p.waitForTimeout(500);
  assert.ok(!p.url().includes('anna'), `PII in URL: ${p.url()}`);
  await noJs.close();
});

await page.screenshot({ path: 'tests/e2e/screenshot-390.png', fullPage: true });
await browser.close();

console.log(results.join('\n'));
process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
