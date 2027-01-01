// tests/refresher/part1-batch-check.spec.js
//
// Find a batch in /admin/batches by search text and snapshot its list card + detail pane
// (and, with OPEN_SETTINGS=1, its Settings tab). Optional SET_TYPE changes Batch type there.
//
//   QUERY=9201 TAG=1.3-check [PROBE_ROLE=trainer] [OPEN_SETTINGS=1] [SET_TYPE=PIP]

const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');

const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'admin'}.json`);
const TAG = E.TAG || 'check';

test(`batch check ${TAG}`, async ({ browser }) => {
  test.setTimeout(4 * 60 * 1000);
  fs.mkdirSync(OUT, { recursive: true });
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  let n = 0;
  const snap = async (label) => {
    const base = path.join(OUT, `${TAG}_${String(++n).padStart(2, '0')}_${label}`);
    await page.waitForTimeout(1200);
    fs.writeFileSync(`${base}.aria.yml`, await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: `${base}.png`, fullPage: true });
  };

  await page.goto(new URL(E.START_PATH || 'admin/batches', BASE_URL).toString());
  const search = page.getByRole('textbox', { name: /Search cohorts|Search batches|Search/i }).first();
  await search.waitFor({ timeout: 30000 });
  await search.fill(E.QUERY || '');
  await page.waitForTimeout(2500);
  await snap('list');

  const card = page.getByRole('button', { name: new RegExp(E.QUERY) }).first();
  if (await card.count()) {
    await card.click();
    await snap('detail');
    if (E.OPEN_SETTINGS) {
      await page.getByRole('tab', { name: 'Settings' }).click();
      await snap('settings');
      if (E.SET_TYPE) {
        const box = page.getByRole('combobox', { name: /Batch type/i }).first();
        await box.click();
        await page.getByRole('option', { name: E.SET_TYPE, exact: true }).click();
        await snap('type-picked');
        if (!E.NO_SAVE) await page.getByRole('button', { name: /^Save/i }).first().click();
        await snap('saved');
        await page.reload();
        await search.waitFor({ timeout: 30000 });
        await search.fill(E.QUERY);
        await page.waitForTimeout(2500);
        await page.getByRole('button', { name: new RegExp(E.QUERY) }).first().click();
        await snap('after-reload');
      }
    }
  }
  await context.close();
});
