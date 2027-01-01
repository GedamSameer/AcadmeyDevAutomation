// tests/refresher/r2-explore.spec.js
// Phase 5 R2: open Refreshers → Cohorts → New cohort as admin and snapshot the form; record /api/refreshers calls.
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'refadmin1'}.json`);
test('R2 explore', async ({ browser }) => {
  test.setTimeout(4 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const api = [];
  page.on('response', async (r) => {
    if (!/\/api\/(refreshers|crm|roles)/.test(r.url())) return;
    let b = ''; try { b = (await r.text()).slice(0, 400); } catch {}
    api.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '')} ${r.request().postData() || ''} => ${b}`);
  });
  await page.goto(new URL('admin/refreshers', BASE_URL).toString());
  await page.getByRole('tab', { name: /^Cohorts/ }).click();
  await page.getByRole('button', { name: 'New cohort' }).click();
  await page.waitForTimeout(3000);
  fs.writeFileSync(path.join(OUT, 'r2x_01_new.aria.yml'), await page.locator('body').ariaSnapshot());
  await page.screenshot({ path: path.join(OUT, 'r2x_01_new.png'), fullPage: true });
  fs.writeFileSync(path.join(OUT, 'r2x_api.txt'), api.join('\n'));
  await context.close();
});
