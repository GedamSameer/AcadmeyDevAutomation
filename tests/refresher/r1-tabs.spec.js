// tests/refresher/r1-tabs.spec.js
// Phase 5 R1: open /admin/refreshers as PROBE_ROLE, snapshot each tab, open the first cohort,
// and list every button / tab / link name seen, for comparing what each role can do.
//   PROBE_ROLE=reftrn1 TAG=r12 npx playwright test tests/refresher/r1-tabs.spec.js
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'admin'}.json`);
const TAG = E.TAG || 'r1';
test(`R1 tabs ${TAG}`, async ({ browser }) => {
  test.setTimeout(5 * 60 * 1000);
  fs.mkdirSync(OUT, { recursive: true });
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const seen = {};
  let n = 0;
  const snap = async (label) => {
    await page.waitForTimeout(1800);
    const base = path.join(OUT, `${TAG}_${String(++n).padStart(2, '0')}_${label}`);
    const aria = await page.locator('body').ariaSnapshot();
    fs.writeFileSync(`${base}.aria.yml`, aria);
    await page.screenshot({ path: `${base}.png`, fullPage: true });
    seen[label] = [...new Set([...aria.matchAll(/- (button|tab|link|menuitem) "([^"]+)"/g)].map((m) => `${m[1]}: ${m[2]}`))];
  };
  await page.goto(new URL(E.START || 'admin/refreshers', BASE_URL).toString());
  await page.waitForLoadState('networkidle').catch(() => {});
  await snap('landing');
  for (const t of ['Trainings', 'History', 'Cohorts']) {
    const tab = page.getByRole('tab', { name: new RegExp(`^${t}`) }).or(page.getByRole('button', { name: new RegExp(`^${t}$`) })).first();
    if (!(await tab.count())) { seen[t] = ['(tab missing)']; continue; }
    await tab.click();
    await snap(t.toLowerCase());
  }
  // Open the first cohort, if the list offers one.
  const row = page.getByRole('row').nth(1).or(page.getByRole('button', { name: /QA|Coaches/ })).first();
  if (await row.count()) { await row.click().catch(() => {}); await snap('cohort-open'); }
  fs.writeFileSync(path.join(OUT, `${TAG}_controls.json`), JSON.stringify(seen, null, 1));
  await context.close();
});
