// tests/refresher/assign-trainer.spec.js
// As admin: open a batch (QUERY) and assign TRAINER_NAME through the header "Trainer" control.
//   PROBE_ROLE=refadmin1 QUERY=9207 TRAINER_NAME="Refresher Trainer1" [EXPLORE=1]
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'admin'}.json`);
test('assign trainer', async ({ browser }) => {
  test.setTimeout(4 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const net = [];
  page.on('response', async (r) => {
    if (r.request().method() === 'GET' || /validate/.test(r.url())) return;
    let body = null; try { body = await r.text(); } catch {}
    net.push({ url: r.url(), method: r.request().method(), status: r.status(), req: r.request().postData(), body: (body || '').slice(0, 1500) });
  });
  let n = 0;
  const snap = async (label) => {
    const base = path.join(OUT, `p1_assign_${String(++n).padStart(2, '0')}_${label}`);
    await page.waitForTimeout(1200);
    fs.writeFileSync(`${base}.aria.yml`, await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: `${base}.png`, fullPage: true });
  };
  await page.goto(new URL('admin/batches', BASE_URL).toString());
  const search = page.getByRole('textbox', { name: /Search/i }).first();
  await search.waitFor({ timeout: 30000 });
  await search.fill(E.QUERY);
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: new RegExp(E.QUERY) }).first().click();
  await page.waitForTimeout(1500);
  await page.getByRole('tab', { name: 'Settings' }).click();
  await page.waitForTimeout(1200);
  // The batch's trainer is its reporting manager (first manager field).
  const rm = page.getByRole('textbox', { name: /name@/ }).first();
  const clear = page.getByRole('button', { name: 'Clear', exact: true }).first();
  if (await clear.isVisible().catch(() => false)) await clear.click();
  await rm.fill(E.TRAINER_EMAIL);
  await rm.press('Tab');
  await page.waitForTimeout(3000);
  await snap('typed');
  if (E.EXPLORE) return context.close();
  await page.getByRole('button', { name: 'Save managers' }).click();
  await page.waitForTimeout(4000);
  await snap('saved');
  fs.writeFileSync(path.join(OUT, 'p1_assign_net.json'), JSON.stringify(net, null, 1));
  await context.close();
});
