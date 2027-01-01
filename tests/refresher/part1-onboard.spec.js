// tests/refresher/part1-onboard.spec.js
//
// Refresher QA Phase 1 (PART 1: Batch banana): drive the /onboarding master sheet with
// parameters from the environment, snapshotting each stage as evidence.
//
//   HOUSE="Out Source" | "In house" | "Traya Core"
//   COHORT="Offline"          Group (cohort) option label
//   BATCH_TYPE=Refresher      leave unset to keep the default (step 1.4)
//   BATCH_NO=9201
//   PARTNER="Traya (TR)"  PARTNER_LOCATION=<label, or "" to leave blank>   (Out Source)
//   LOCATION=<label, or "" to leave blank>                                (In house)
//   ROWS=path/to/rows.csv     per-person sheet (default: N faker rows, see NEW_COUNT)
//   STOP_AT=filled | validated | created
//   TAG=1.2                   evidence file prefix

const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

const { BASE_URL, MANAGER_EMAIL } = require('../support/config');
const { writeBulkCsv } = require('../support/data');
const { OnboardingPage } = require('../pages/OnboardingPage');

const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'admin'}.json`);
const TAG = E.TAG || 'run';
const STOP_AT = E.STOP_AT || 'validated';

test(`PART 1 onboarding ${TAG}`, async ({ browser }) => {
  test.setTimeout(8 * 60 * 1000);
  fs.mkdirSync(OUT, { recursive: true });
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const ob = new OnboardingPage(page);
  // Record the app's API calls (request + JSON response) as evidence of each row's status.
  const net = [];
  page.on('response', async (r) => {
    if (!/\/api\//.test(r.url()) || r.request().method() === 'GET') return;
    let body = null; try { body = await r.json(); } catch {}
    net.push({ url: r.url(), method: r.request().method(), status: r.status(), req: r.request().postData(), body });
  });
  const saveNet = () => fs.writeFileSync(path.join(OUT, `${TAG}_net.json`), JSON.stringify(net, null, 1));
  let n = 0;
  const snap = async (label) => {
    const base = path.join(OUT, `${TAG}_${String(++n).padStart(2, '0')}_${label}`);
    await page.waitForTimeout(800);
    fs.writeFileSync(`${base}.aria.yml`, await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: `${base}.png`, fullPage: true });
  };
  const pick = async (name, option) => {
    await page.getByRole('combobox', { name, exact: true }).click();
    await page.getByRole('option', { name: option, exact: true }).click();
  };

  await page.goto(new URL('onboarding', BASE_URL).toString());
  await pick('House', E.HOUSE || 'Out Source');

  const rows = E.ROWS || path.join(OUT, `${TAG}_rows.csv`);
  if (!E.ROWS) writeBulkCsv(rows, Number(E.NEW_COUNT || 2));
  await ob.uploadSheet(rows);
  await page.waitForTimeout(1500);
  await snap('uploaded');

  await ob.fillManagerEmails(MANAGER_EMAIL);
  await pick('Group (cohort)', E.COHORT || 'Offline');
  // A schedule review may appear once the cohort is chosen.
  if (await ob.looksGood.waitFor({ timeout: 10000 }).then(() => true).catch(() => false)) {
    await ob.reviewSchedule();
  }
  if (E.BATCH_TYPE) await pick('Batch type', E.BATCH_TYPE);
  if (E.PARTNER) await pick('Partner name', E.PARTNER);
  for (const name of ['Partner location', 'Location']) {
    const box = page.getByRole('combobox', { name, exact: true });
    if (await box.count() && await box.isEnabled()) {
      await box.click();
      fs.writeFileSync(path.join(OUT, `${TAG}_${name.replace(/\W/g, '')}_options.json`),
        JSON.stringify(await page.getByRole('option').allInnerTexts()));
      await page.keyboard.press('Escape');
    }
  }
  if (E.PARTNER_LOCATION) await pick('Partner location', E.PARTNER_LOCATION);
  if (E.LOCATION) await pick('Location', E.LOCATION);
  await ob.pickDates();
  await ob.setBatchNo(E.BATCH_NO || '9201');
  await snap('filled');
  if (STOP_AT === 'filled') return context.close();

  const validate = page.getByRole('button', { name: /validate/i }).first();
  if (await validate.isVisible().catch(() => false)) {
    await validate.click();
    await page.waitForTimeout(4000);
  }
  // Validation runs live against the CRM; wait for "Verifying every cell…" to finish.
  await expect(page.getByText(/Verifying every cell/)).toBeHidden({ timeout: 5 * 60 * 1000 });
  await snap('validated');
  saveNet();
  if (STOP_AT === 'validated') return context.close();

  const create = page.getByRole('button', { name: /Create & onboard/i }).first();
  await create.click();
  const confirm = page.getByRole('button', { name: 'Onboard', exact: true });
  if (await confirm.isVisible({ timeout: 5000 }).catch(() => false)) {
    await snap('confirm');
    await confirm.click();
  }
  await page.waitForTimeout(8000);
  await snap('created');
  saveNet();
  await context.close();
});
