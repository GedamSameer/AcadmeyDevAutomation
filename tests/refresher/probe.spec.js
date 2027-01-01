// tests/refresher/probe.spec.js
//
// Exploration helper for the Refresher QA run: log in as a role once, save the session,
// then dump an ARIA snapshot + full-page screenshot of the requested paths.
//
//   PROBE_ROLE=admin PROBE_PATHS=/admin/batches,/onboarding npx playwright test tests/refresher/probe.spec.js --project=chromium

const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');

const { BASE_URL, USERS } = require('../support/config');
const { LoginPage } = require('../pages/LoginPage');
// Same login, but enter the Mool Health workspace tile (kept here: MoolPages needs every Mool env var).
class MoolLoginPage extends LoginPage {
  constructor(page) { super(page); this.enterWorkspace = page.locator("//h3[normalize-space()='Mool Health']"); }
}

const ROLE = process.env.PROBE_ROLE || 'admin';
const PATHS_TO_PROBE = (process.env.PROBE_PATHS || '/admin/batches').split(',').filter(Boolean);
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'probe');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth');

function userFor(role) {
  if (role === 'admin') return {
    email: process.env.ACADEMY_ADMIN_EMAIL, password: process.env.ACADEMY_ADMIN_PASSWORD,
  };
  // Mool Health workspace (R1.4): credentials from .env.
  if (role === 'mooltrn') return { email: process.env.MOOL_TRAINER_EMAIL, password: process.env.MOOL_TRAINER_PASSWORD };
  if (role === 'moolonb') return { email: process.env.MOOL_ONBOARDING_EMAIL, password: process.env.MOOL_ONBOARDING_PASSWORD };
  // Refresher QA phase accounts: PROBE_EMAIL / PROBE_PASSWORD with any other role name.
  if (process.env.PROBE_EMAIL) return {
    email: process.env.PROBE_EMAIL, password: process.env.PROBE_PASSWORD,
  };
  if (role === 'trainer') return USERS.trainer;
  if (role === 'onboarding') return USERS.onboardingSpecialist;
  throw new Error(`unknown role ${role}`);
}

test('probe', async ({ browser }) => {
  test.setTimeout(5 * 60 * 1000);
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(AUTH, { recursive: true });
  const statePath = path.join(AUTH, `${ROLE}.json`);

  let context = fs.existsSync(statePath)
    ? await browser.newContext({ storageState: statePath, viewport: { width: 1440, height: 900 } })
    : await browser.newContext({ viewport: { width: 1440, height: 900 } });
  let page = await context.newPage();

  // Reuse a saved session when it still works; otherwise log in fresh.
  let loggedIn = false;
  if (fs.existsSync(statePath)) {
    await page.goto(new URL(PATHS_TO_PROBE[0], BASE_URL).toString());
    loggedIn = await page.getByRole('navigation').waitFor({ timeout: 15000 }).then(() => true).catch(() => false);
  }
  if (!loggedIn) {
    await context.close();
    context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    page = await context.newPage();
    // Some roles (QA) land on a hub with no sidebar; keep the session if login itself got through.
    try { await new (ROLE.startsWith('mool') ? MoolLoginPage : LoginPage)(page).login(userFor(ROLE)); }
    catch (e) { if (process.env.ALLOW_NO_NAV !== '1') throw e; console.log('login finished without sidebar: ' + page.url()); }
    await context.storageState({ path: statePath });
  }

  for (const p of PATHS_TO_PROBE) {
    await page.goto(new URL(p, BASE_URL).toString());
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(2500);
    const slug = `${ROLE}${p.replace(/[^a-z0-9]+/gi, '_')}`;
    fs.writeFileSync(path.join(OUT, `${slug}.aria.yml`), await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: path.join(OUT, `${slug}.png`), fullPage: true });
    console.log(`probed ${p} -> ${page.url()}`);
  }
  await context.close();
});
