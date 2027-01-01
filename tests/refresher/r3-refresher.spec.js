// tests/refresher/r3-refresher.spec.js
// Phase 5 R3 (creating a refresher) as trainer. STEP:
//   explore – title limit, http/https link, live-session fields in the New refresher form (nothing saved)
// Evidence: tests/test-data/refresher/evidence/r3_<STEP>_*.png|aria.yml, r3_<STEP>_api.txt
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const STEP = E.STEP || 'explore';
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'reftrn1'}.json`);
const FILES = E.FILES_DIR || '';
const TITLE = E.TITLE || 'QA-R3 Materials check';

test(`R3 ${STEP}`, async ({ browser }) => {
  test.setTimeout(20 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const api = [];
  page.on('request', (r) => { if (/s3|amazonaws|upload/i.test(r.url()) && r.method() !== 'GET') api.push(`REQ ${r.method()} ${r.url().slice(0, 160)}`); });
  page.on('response', async (r) => {
    if (!/\/api\//.test(r.url()) || r.request().method() === 'GET') return;
    let b = ''; try { b = (await r.text()).slice(0, 700); } catch {}
    api.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '')} ${(r.request().postData() || '').slice(0, 700)} => ${b}`);
  });
  let n = 0;
  const snap = async (label) => {
    await page.waitForTimeout(1200);
    const base = path.join(OUT, `r3_${STEP}_${String(++n).padStart(2, '0')}_${label}`);
    fs.writeFileSync(`${base}.aria.yml`, await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: `${base}.png`, fullPage: true });
  };
  const dlg = page.getByRole('dialog').first();
  const msgs = async () => [...new Set((await dlg.innerText().catch(() => '')).split('\n').map((l) => l.trim())
    .filter((l) => /must|invalid|http|characters|too|limit|max|required|allowed|only|add a|session|upload|MB|GB|fail|error/i.test(l) && l.length < 200))].join(' | ');
  const say = async (label) => console.log(`[${label}] ${await msgs()}`);
  const openNew = async () => {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: 'New refresher' }).click();
    await dlg.waitFor();
    const cb = dlg.getByRole('combobox', { name: 'Cohort *' });
    if (await cb.evaluate((el) => el.tagName === 'SELECT')) await cb.selectOption({ label: E.COHORT || 'QA PC Mumbai' });
    else { await cb.click(); await page.getByRole('option', { name: new RegExp('^' + (E.COHORT || 'QA PC Mumbai')) }).first().click(); }
  };

  if (STEP === 'explore') {
    await openNew();
    const title = dlg.getByRole('textbox', { name: 'Title *' });
    const long = 'QA-R3 ' + 'x'.repeat(119);
    await title.fill(long);
    console.log(`[title] typed ${long.length} chars, field holds ${(await title.inputValue()).length}, maxlength=${await title.getAttribute('maxlength')}`);
    await dlg.getByRole('textbox', { name: 'Objective *' }).fill('QA test R3: not saved.');
    await dlg.getByRole('button', { name: 'Save draft' }).click();
    await page.waitForTimeout(2000); await snap('long-title'); await say('save with 125-char title');
    console.log('[dialog open after save] ' + await dlg.isVisible().catch(() => false));
    if (!(await dlg.isVisible().catch(() => false))) { console.log('!! saved with long title'); }
    else {
      await dlg.getByRole('textbox', { name: 'Link title' }).fill('QA http link');
      await dlg.getByRole('textbox', { name: 'Link URL' }).fill('http://example.com/qa-r3');
      await dlg.getByRole('button', { name: 'Add link' }).click(); await page.waitForTimeout(1200);
      await snap('http-link'); await say('add http link');
      await dlg.getByRole('textbox', { name: 'Link title' }).fill('QA https link');
      await dlg.getByRole('textbox', { name: 'Link URL' }).fill('https://example.com/qa-r3');
      await dlg.getByRole('button', { name: 'Add link' }).click(); await page.waitForTimeout(1200);
      await snap('https-link'); await say('add https link');
      await dlg.getByRole('switch').first().click(); await page.waitForTimeout(1200);
      await snap('live-on'); await say('live session on');
      await dlg.getByRole('button', { name: 'Cancel' }).click();
    }
  }
  // Open a refresher by title prefix (OPEN) from the Trainings list, then click its Edit.
  const openEdit = async (prefix) => {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\  fs.writeFileSync(path.join(OUT, `r3_${STEP}_api.txt`)')) }).first().click();
    await page.waitForTimeout(2500);
    await page.getByRole('button', { name: 'Edit', exact: true }).first().click();
    await dlg.waitFor(); await page.waitForTimeout(1500);
  };
  const upload = async (file, waitMs) => {
    const before = await dlg.innerText();
    const t0 = Date.now();
    await dlg.locator('input[type=file]').first().setInputFiles(path.join(FILES, file));
    let sawProgress = '';
    for (let i = 0; i < waitMs / 1000; i++) {
      await page.waitForTimeout(1000);
      const txt = await dlg.innerText();
      const pct = txt.match(/\d{1,3}\s?%/);
      if (pct && !sawProgress) { sawProgress = pct[0]; await snap('progress-' + file); }
      const err = txt.split('\n').find((l) => /too large|exceed|max|not allowed|unsupported|fail|limit|MB/i.test(l) && !before.includes(l));
      if (err) { console.log(`[${file}] message after ${Math.round((Date.now() - t0) / 1000)}s: ${err}`); break; }
      if (txt.includes(file) && !/\d{1,3}\s?%|Uploading/i.test(txt)) { console.log(`[${file}] attached after ${Math.round((Date.now() - t0) / 1000)}s, progress seen: ${sawProgress || 'none'}`); break; }
    }
    await snap('after-' + file);
  };

  if (STEP === 'materials') {
    await openEdit(E.OPEN || 'QA-R3 xxx');
    await dlg.getByRole('textbox', { name: 'Title *' }).fill(TITLE);
    await dlg.getByRole('textbox', { name: 'Objective *' }).fill('QA test R3.2–R3.4: material uploads, links and two live sessions. Draft only, do not publish.');
    await snap('edit-open'); await say('edit open');
    for (const [f, w] of [['qa-r3-small.pdf', 60000], ['qa-r3-small.mp4', 60000], ['qa-r3-small.mov', 60000], ['qa-r3-deck.pptx', 60000], ['qa-r3-510mb.mp4', 60000], ['qa-r3-52mb.pdf', 60000], ['qa-r3-105mb.mp4', 600000]]) await upload(f, w);
    await dlg.getByRole('textbox', { name: 'Link title' }).fill('QA https link');
    await dlg.getByRole('textbox', { name: 'Link URL' }).fill('https://example.com/qa-r3');
    await dlg.getByRole('button', { name: 'Add link' }).click(); await page.waitForTimeout(1000);
    const sw = dlg.getByRole('switch').first();
    if ((await sw.getAttribute('aria-checked')) !== 'true') await sw.click();
    await page.waitForTimeout(800);
    const fillSession = async (k, date, time) => {
      const nm = dlg.getByRole('textbox', { name: 'Trainer name *' }).nth(k);
      await nm.fill('Refresher Trainer1');
      await dlg.getByRole('textbox', { name: 'Meet link' }).nth(k).fill('https://meet.google.com/qa-r3-test' + (k + 1));
      const d = dlg.getByRole('textbox', { name: 'Date' }).nth(k); const t = dlg.getByRole('textbox', { name: 'Time' }).nth(k);
      console.log(`[session ${k + 1} inputs] date type=${await d.getAttribute('type')} time type=${await t.getAttribute('type')}`);
      await d.fill(date); await t.fill(time);
    };
    await fillSession(0, E.D1 || '2026-12-15', '11:00');
    await dlg.getByRole('button', { name: 'Add session (another shift)' }).click(); await page.waitForTimeout(800);
    await fillSession(1, E.D1 || '2026-12-15', '16:00');
    await snap('filled'); await say('before save');
    await dlg.getByRole('button', { name: /^Save( draft| changes)?$/ }).first().click();
    await page.waitForTimeout(3500);
    await snap('saved'); console.log('[after save] dialog open=' + await dlg.isVisible().catch(() => false) + ' ' + (await msgs()));
  }
  // R3.5: an empty draft; Publish must be blocked with a reason.
  if (STEP === 'empty') {
    await openNew();
    await dlg.getByRole('textbox', { name: 'Title *' }).fill(E.EMPTY_TITLE || 'QA-R3 Empty publish check');
    await dlg.getByRole('textbox', { name: 'Objective *' }).fill('QA test R3.5: no material, no live session. Draft only, do not publish.');
    const sp = dlg.getByRole('button', { name: 'Save & publish' });
    console.log('[form] Save & publish disabled=' + await sp.isDisabled() + ' | ' + await msgs());
    await snap('form');
    await dlg.getByRole('button', { name: 'Save draft' }).click(); await page.waitForTimeout(2500);
    if (await dlg.isVisible().catch(() => false)) await dlg.getByRole('button', { name: /^(Cancel|Close)$/ }).first().click().catch(() => {});
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: new RegExp('^' + (E.EMPTY_TITLE || 'QA-R3 Empty publish check')) }).first().click();
    await page.waitForTimeout(2500);
    const pub = page.getByRole('button', { name: 'Publish', exact: true }).first();
    console.log('[detail] Publish disabled=' + await pub.isDisabled().catch(() => '?') + ' | ' + (await page.locator('body').innerText()).split('\n').filter((l) => /publish/i.test(l)).slice(0, 4).join(' | '));
    await pub.click({ force: true }).catch(() => {}); await page.waitForTimeout(1500);
    await snap('detail-publish-clicked');
  }
  // Reopen and list what was kept.
  if (STEP === 'verify') {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: new RegExp('^' + TITLE) }).first().click();
    await page.waitForTimeout(3000);
    await snap('detail');
    console.log((await page.getByRole('dialog').first().innerText().catch(async () => await page.locator('body').innerText())).split('\n').filter((l) => l.trim()).slice(0, 60).join(' | '));
  }
  fs.writeFileSync(path.join(OUT, `r3_${STEP}_api.txt`), api.join('\n'));
  await context.close();
});
