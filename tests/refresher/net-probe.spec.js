// tests/refresher/net-probe.spec.js
// Exploration: record the JSON API responses a page loads (to find phone numbers for step 1.2 rows).
//   PROBE_ROLE=refadmin1 PROBE_PATHS=admin/pool npx playwright test tests/refresher/net-probe.spec.js
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'probe');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'admin'}.json`);
test('net probe', async ({ browser }) => {
  test.setTimeout(4 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH });
  const page = await context.newPage();
  const got = [];
  page.on('response', async (r) => {
    if (!/json/.test(r.headers()['content-type'] || '')) return;
    try { got.push({ url: r.url(), method: r.request().method(), body: await r.json() }); } catch {}
  });
  for (const p of (E.PROBE_PATHS || 'admin/pool').split(',')) {
    await page.goto(new URL(p, BASE_URL).toString());
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(3000);
  }
  fs.writeFileSync(path.join(OUT, `net_${E.TAG || 'run'}.json`), JSON.stringify(got, null, 1));
  await context.close();
});
