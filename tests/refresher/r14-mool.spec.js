// tests/refresher/r14-mool.spec.js
// Phase 5 R1.4: log in as a Mool-only admin step by step, snapshotting each screen, then enter
// WORKSPACE (Mool Health | Traya) and open /admin/refreshers. Records /api/refreshers responses.
//   R14_EMAIL=... R14_PASSWORD=... WORKSPACE="Mool Health" TAG=r14m npx playwright test tests/refresher/r14-mool.spec.js
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const TAG = E.TAG || 'r14';
test(`R1.4 ${TAG}`, async ({ browser }) => {
  test.setTimeout(5 * 60 * 1000);
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const api = [];
  page.on('response', async (r) => {
    if (!/\/api\/(refreshers|auth\/me|v2\/auth\/switch-tenant)/.test(r.url())) return;
    let body = ''; try { body = (await r.text()).slice(0, 300); } catch {}
    api.push(`${r.status()} ${r.request().method()} ${r.url().replace(BASE_URL.replace(/\/$/, ''), '')} ${body}`);
  });
  let n = 0;
  const snap = async (label) => {
    await page.waitForTimeout(1500);
    const base = path.join(OUT, `${TAG}_${String(++n).padStart(2, '0')}_${label}`);
    fs.writeFileSync(`${base}.aria.yml`, await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: `${base}.png`, fullPage: true });
    console.log(`[${label}] ${page.url()}`);
  };
  await page.goto(BASE_URL);
  await page.getByRole('textbox', { name: 'Email' }).fill(E.R14_EMAIL);
  await page.getByRole('textbox', { name: 'Password' }).fill(E.R14_PASSWORD);
  await page.getByRole('button', { name: 'Send code' }).click();
  await page.waitForTimeout(3000);
  await snap('after-send-code');
  const verify = page.getByRole('button', { name: /Verify/ });
  if (await verify.count()) { await verify.click(); await page.waitForTimeout(3000); }
  await snap('after-verify');
  const skip = page.getByRole('button', { name: /Skip for now/ });
  if (await skip.count()) { await skip.click(); await page.waitForTimeout(2000); await snap('after-skip'); }
  const tile = page.locator(`//h3[normalize-space()='${E.WORKSPACE || 'Mool Health'}']`).or(page.getByRole('button', { name: E.WORKSPACE || 'Mool Health', exact: true })).first();
  if (await tile.count()) { await tile.click(); await page.waitForTimeout(4000); await snap('after-workspace'); }
  await page.goto(new URL('admin/refreshers', BASE_URL).toString());
  await page.waitForLoadState('networkidle').catch(() => {});
  await snap('admin-refreshers');
  fs.writeFileSync(path.join(OUT, `${TAG}_api.txt`), api.join('\n'));
  console.log(api.join('\n'));
  await context.close();
});
