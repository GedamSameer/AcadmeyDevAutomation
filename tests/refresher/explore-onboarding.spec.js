// tests/refresher/explore-onboarding.spec.js
//
// Exploration for PART 1: what the /onboarding master sheet offers once a House is picked.
// Uses the admin session saved by probe.spec.js.
//
//   HOUSE="Out Source" npx playwright test tests/refresher/explore-onboarding.spec.js --project=chromium

const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');

const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'probe');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${process.env.PROBE_ROLE || 'admin'}.json`);
const HOUSE = process.env.HOUSE || 'Out Source';

async function optionsOf(page, name) {
  const box = page.getByRole('combobox', { name, exact: true });
  if (!(await box.count())) return '(absent)';
  if (!(await box.isEnabled().catch(() => false))) return '(disabled)';
  await box.click();
  await page.waitForTimeout(800);
  const opts = await page.getByRole('option').allInnerTexts();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  return opts;
}

test('explore onboarding', async ({ browser }) => {
  test.setTimeout(3 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  const page = await context.newPage();
  await page.goto(new URL('onboarding', BASE_URL).toString());
  await page.getByRole('combobox', { name: 'House' }).waitFor();

  const report = { house: await optionsOf(page, 'House') };
  await page.getByRole('combobox', { name: 'House' }).click();
  await page.getByRole('option', { name: HOUSE, exact: true }).click();
  await page.waitForTimeout(1500);

  for (const n of ['Group (cohort)', 'Batch type', 'Partner name', 'Partner location', 'Location', 'Module', 'Track']) {
    report[n] = await optionsOf(page, n);
  }
  const slug = `onboarding_${HOUSE.replace(/\W+/g, '_')}`;
  fs.writeFileSync(path.join(OUT, `${slug}.options.json`), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(OUT, `${slug}.aria.yml`), await page.locator('body').ariaSnapshot());
  await page.screenshot({ path: path.join(OUT, `${slug}.png`), fullPage: true });

  const sample = page.getByRole('button', { name: 'Sample sheet' });
  if (await sample.isEnabled()) {
    const [dl] = await Promise.all([page.waitForEvent('download'), sample.click()]);
    await dl.saveAs(path.join(OUT, `sample_${dl.suggestedFilename()}`));
  }
  await context.close();
});
