// tests/refresher/r15-switch.spec.js
// Phase 5 R1.5: as an admin + trainer account, switch to the Trainer view from the user card,
// check /admin/refreshers (cohort write actions) and a batch (Change batch), then switch back.
//   PROBE_ROLE=refadmin1 TAG=r15 [EXPLORE=1] npx playwright test tests/refresher/r15-switch.spec.js
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'admin'}.json`);
const TAG = E.TAG || 'r15';
test(`R1.5 ${TAG}`, async ({ browser }) => {
  test.setTimeout(5 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  let n = 0;
  const snap = async (label) => {
    await page.waitForTimeout(1800);
    const base = path.join(OUT, `${TAG}_${String(++n).padStart(2, '0')}_${label}`);
    fs.writeFileSync(`${base}.aria.yml`, await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: `${base}.png`, fullPage: true });
  };
  const found = {};
  const check = async (phase) => {
    // Refreshers → Cohorts: cohort write actions.
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.waitForLoadState('networkidle').catch(() => {});
    const coh = page.getByRole('tab', { name: /^Cohorts/ });
    if (await coh.count()) await coh.click();
    await snap(phase + '-cohorts');
    const cohortWrite = await page.getByRole('button', { name: /^(New cohort|Edit |Archive )/ }).count();
    // Batch view: Reassign Trainee (change batch) on a trainee row.
    await page.goto(new URL('admin/batches', BASE_URL).toString());
    const search = page.getByRole('textbox', { name: /Search/i }).first();
    let reassign = 'no batch view';
    if (await search.waitFor({ timeout: 20000 }).then(() => true).catch(() => false)) {
      await search.fill(E.QUERY || '9207');
      await page.waitForTimeout(2500);
      const card = page.getByRole('button', { name: new RegExp(E.QUERY || '9207') }).first();
      if (await card.count()) { await card.click(); await page.waitForTimeout(1500); reassign = await page.getByRole('button', { name: /Reassign Trainee|Change batch/i }).count(); }
      else reassign = 'batch not listed';
    }
    await snap(phase + '-batch');
    // Trainee profile: change batch / cohort action.
    await page.goto(new URL('trainee/' + (E.TRAINEE || 'tr-d28f5bb4'), BASE_URL).toString());
    await page.waitForLoadState('networkidle').catch(() => {});
    await snap(phase + '-trainee');
    const profileChange = await page.getByRole('button', { name: /Change batch|Move batch|Reassign/i }).count()
      + await page.getByRole('menuitem', { name: /Change batch|Move batch/i }).count();
    const roleLabel = await page.locator('aside, [role=complementary]').first().innerText().catch(() => '');
    found[phase] = { cohortWrite, reassign, profileChange, sidebarRole: (roleLabel.match(/Refresher Admin1\s*\n\s*([^\n]+)/) || [])[1] || '?' };
  };
  const switchTo = async (view) => {
    await page.getByText(E.USER_NAME || 'Refresher Admin1', { exact: true }).first().click();
    await page.waitForTimeout(800);
    await snap('switch-menu-' + view.replace(/\W/g, ''));
    await page.getByRole('button', { name: view, exact: true }).click();
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(2500);
    await snap('after-switch-' + view.replace(/\W/g, ''));
  };
  await page.goto(new URL('admin/refreshers', BASE_URL).toString());
  await check('1admin');
  await switchTo('Trainer');
  await check('2trainer');
  await switchTo('Academy Admin');
  await check('3admin-again');
  fs.writeFileSync(path.join(OUT, TAG + '_result.json'), JSON.stringify(found, null, 1));
  console.log(JSON.stringify(found));
  await context.close();
});
