// tests/refresher/find-people.spec.js
//
// Exploration for step 1.2: find phone numbers for the LIVE / already-trainee / exited rows.
// Snapshots the /onboarding "Onboarded Candidates" tab and one pool person's History.
//
//   PROBE_ROLE=refadmin1 POOL_NAME="QA Bulk Mumbai 147" npx playwright test tests/refresher/find-people.spec.js

const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');

const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'probe');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'admin'}.json`);

test('find people', async ({ browser }) => {
  test.setTimeout(4 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const snap = async (label) => {
    await page.waitForTimeout(2000);
    fs.writeFileSync(path.join(OUT, `find_${label}.aria.yml`), await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: path.join(OUT, `find_${label}.png`), fullPage: true });
  };

  await page.goto(new URL('onboarding', BASE_URL).toString());
  await page.getByRole('tab', { name: 'Onboarded Candidates' }).click();
  await snap('candidates');

  await page.goto(new URL('admin/pool', BASE_URL).toString());
  const item = page.getByRole('listitem').filter({ hasText: E.POOL_NAME || 'QA Bulk Mumbai 147' }).first();
  await item.getByRole('button', { name: 'History' }).click();
  await snap('pool_history');
  await context.close();
});
