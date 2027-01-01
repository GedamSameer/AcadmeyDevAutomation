// tests/refresher/r4-assign.spec.js
// Phase 5 R4 (assigning and email) as trainer. QA fixtures only. STEP:
//   open     – open refresher TITLE (CLICK=regex clicks a button, TAB=assign-dialog tab to show)
//   pick     – assign AGENTS (comma list of names) through "Pick agents"
//   publish  – Publish the refresher, choosing to email (confirm text logged)
//   paste    – assign through "Paste list" (PASTE, lines separated by |)
//   all      – "Select all N matching" then assign
//   batch    – assign "By batch" (BATCH name regex)
//   copy     – "Copy from refresher" (FROM title regex, FILTER label regex)
// Evidence: tests/test-data/refresher/evidence/r4_<STEP>_*.png|aria.yml, r4_<STEP>_api.txt
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const STEP = E.STEP || 'open';
const TAG = E.TAG || STEP;
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'reftrn1'}.json`);
const TITLE = E.TITLE || 'QA-R4 Assign and email';
const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test(`R4 ${TAG}`, async ({ browser }) => {
  test.setTimeout(4 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const api = [];
  page.on('response', async (r) => {
    if (!/\/api\//.test(r.url()) || r.request().method() === 'GET') return;
    let b = ''; try { b = (await r.text()).slice(0, 1500); } catch {}
    api.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '')} ${(r.request().postData() || '').slice(0, 800)} => ${b}`);
  });
  let n = 0;
  const snap = async (label) => {
    await page.waitForTimeout(1200);
    const base = path.join(OUT, `r4_${TAG}_${String(++n).padStart(2, '0')}_${label}`);
    fs.writeFileSync(`${base}.aria.yml`, await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: `${base}.png`, fullPage: true });
  };
  const lines = async (loc, re) => (await loc.innerText().catch(() => '')).split('\n').map((l) => l.trim()).filter((l) => l && (!re || re.test(l)) && l.length < 250);
  const openRef = async () => {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: new RegExp('^' + rx(TITLE)) }).first().click();
    await page.waitForTimeout(3000);
  };
  const ad = page.getByRole('dialog', { name: /^Assign agents/ });
  const openAssign = async (tab) => {
    await page.getByRole('button', { name: 'Assign agents' }).click();
    await ad.waitFor(); await page.waitForTimeout(1500);
    if (tab) { await ad.getByRole('tab', { name: new RegExp('^' + tab) }).click(); await page.waitForTimeout(1500); }
  };
  const submit = async () => {
    const btn = ad.getByRole('button', { name: /^Assign (up to )?\d+ agent/ });
    console.log('[submit button] ' + (await btn.innerText().catch(() => 'none')) + ' disabled=' + await btn.isDisabled().catch(() => '?'));
    if (await btn.isDisabled().catch(() => true)) { console.log('[submit] nothing to assign'); return; }
    await btn.click();
    await page.waitForTimeout(2000);
    const conf = page.getByRole('alertdialog').or(page.getByRole('dialog').filter({ hasNotText: 'Pick agents' }).filter({ hasNotText: 'Assignees (' })).last();
    if (await conf.isVisible().catch(() => false)) {
      console.log('[confirm] ' + (await lines(conf)).join(' | '));
      await snap('confirm');
      const yes = conf.getByRole('button', { name: E.CONFIRM ? new RegExp(E.CONFIRM) : /^(Assign|Yes|Confirm|Send|Assign and email)/ }).last();
      if (await yes.count()) await yes.click();
      await page.waitForTimeout(3000);
    }
    console.log('[after assign] ' + (await lines(page.locator('body'), /assign|email|already|restored|skipp|added|matched/i)).slice(0, 12).join(' | '));
  };

  if (STEP === 'open') {
    if (E.SCROLL) { await openRef(); if (E.CLICK) { await page.getByRole('tab', { name: new RegExp(E.CLICK) }).or(page.getByRole('button', { name: new RegExp(E.CLICK) })).first().click(); await page.waitForTimeout(2000); } await page.getByText(new RegExp(E.SCROLL)).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(800); await page.screenshot({ path: path.join(OUT, `r4_${TAG}_view.png`) }); await context.close(); return; }
    await openRef();
    await snap('detail');
    console.log((await lines(page.getByRole('dialog', { name: TITLE, exact: true }))).slice(0, 80).join(' | '));
    if (E.CLICK) { await page.getByRole('button', { name: new RegExp(E.CLICK) }).or(page.getByRole('tab', { name: new RegExp(E.CLICK) })).first().click(); await page.waitForTimeout(2500); await snap('clicked'); console.log('[clicked] ' + (await lines(page.getByRole('dialog').last())).slice(0, +(E.NL || 40)).join(' | ')); }
    if (E.TAB) { await openAssign(E.TAB); await snap('tab'); console.log('[tab] ' + (await lines(ad)).slice(0, 60).join(' | ')); }
  }
  if (STEP === 'pick') {
    await openRef(); await openAssign();
    if (E.REASON) await ad.getByRole('button', { name: E.REASON, exact: true }).click();
    for (const a of (E.AGENTS || '').split(',').map((s) => s.trim()).filter(Boolean)) {
      await ad.getByRole('searchbox').fill(a); await page.waitForTimeout(1500);
      await ad.getByRole('checkbox', { name: 'Select ' + a, exact: true }).check();
    }
    await ad.getByRole('searchbox').fill(''); await page.waitForTimeout(800);
    await snap('picked'); console.log('[picked] ' + (await lines(ad, /selected|already|assigned|email/i)).join(' | '));
    await submit(); await snap('assigned');
    console.log((await lines(page.getByRole('dialog', { name: TITLE, exact: true }), /QA Bulk|Emailed|On publish|assigned|Read|Unread/i)).slice(0, 40).join(' | '));
  }
  if (STEP === 'publish') {
    await openRef();
    await page.getByRole('button', { name: 'Publish', exact: true }).first().click();
    await page.waitForTimeout(2000); await snap('publish-dialog');
    const d = page.getByRole('dialog').last();
    console.log('[publish dialog] ' + (await lines(d)).join(' | '));
    const btn = d.getByRole('button', { name: new RegExp(E.PUB_BTN || 'email', 'i') }).last();
    console.log('[click] ' + await btn.innerText());
    await btn.click(); await page.waitForTimeout(4000);
    await snap('published');
    console.log((await lines(page.getByRole('dialog', { name: TITLE, exact: true }), /QA Bulk|Emailed|published|email|sent/i)).slice(0, 40).join(' | '));
  }
  if (STEP === 'paste') {
    await openRef(); await openAssign('Paste list');
    await ad.getByRole('textbox').last().fill((E.PASTE || '').split('|').join('\n'));
    const chk = ad.getByRole('button', { name: /check|preview|match/i }).first();
    if (await chk.count()) { await chk.click(); }
    await page.waitForTimeout(3000); await snap('preview');
    console.log('[preview] ' + (await lines(ad)).slice(0, 60).join(' | '));
    const add = ad.getByRole('button', { name: /^Add \d+ to selection/ });
    if (await add.isEnabled().catch(() => false)) { console.log('[add] ' + await add.innerText()); await add.click(); await page.waitForTimeout(1200); }
    if (!E.NOSUBMIT) { await submit(); await snap('assigned'); }
  }
  if (STEP === 'all') {
    await openRef(); await openAssign();
    await ad.getByRole('checkbox', { name: 'Select all on page' }).check(); await page.waitForTimeout(1200);
    const all = ad.getByRole('button', { name: /^Select all \d+ matching/ });
    console.log('[select all] ' + await all.innerText().catch(() => 'missing'));
    await all.click(); await page.waitForTimeout(1500);
    await snap('selected'); console.log('[selected] ' + (await lines(ad, /selected|matching|Assign \d/i)).join(' | '));
    await submit(); await snap('assigned');
  }
  if (STEP === 'batch') {
    await openRef(); await openAssign('By batch');
    await snap('tab'); console.log('[by batch] ' + (await lines(ad)).slice(0, 40).join(' | '));
    const cb = ad.getByRole('combobox').first();
    if (await cb.evaluate((el) => el.tagName === 'SELECT')) {
      const opts = await cb.locator('option').allInnerTexts(); console.log('[batches] ' + opts.slice(0, 40).join(' | '));
      const o = opts.find((t) => new RegExp(E.BATCH).test(t)); await cb.selectOption({ label: o });
    } else { await cb.click(); await page.getByRole('option', { name: new RegExp(E.BATCH) }).first().click(); }
    await page.waitForTimeout(1500);
    await ad.getByRole('button', { name: /^Check batch members/ }).click();
    await page.waitForTimeout(3000); await snap('batch-picked');
    const t = (await lines(ad)); const i = t.findIndex((l) => /^Check batch members/.test(l));
    console.log('[batch preview] ' + t.slice(i, i + 80).join(' | '));
    const addB = ad.getByRole('button', { name: /^Add \d+ to selection/ });
    if (await addB.isEnabled().catch(() => false)) { console.log('[add] ' + await addB.innerText()); await addB.click(); await page.waitForTimeout(1200); }
    if (!E.NOSUBMIT) { await submit(); await snap('assigned'); }
  }
  if (STEP === 'copy') {
    await openRef(); await openAssign('Copy from refresher');
    await snap('tab'); console.log('[copy tab] ' + (await lines(ad)).slice(0, 40).join(' | '));
    const cb = ad.getByRole('combobox').first();
    if (await cb.evaluate((el) => el.tagName === 'SELECT')) {
      const opts = await cb.locator('option').allInnerTexts(); const o = opts.find((t) => new RegExp(E.FROM).test(t)); await cb.selectOption({ label: o });
    } else { await cb.click(); await page.getByRole('option', { name: new RegExp(E.FROM) }).first().click(); }
    await page.waitForTimeout(2000);
    if (E.FILTER) { await ad.getByRole('combobox', { name: 'Which agents' }).click(); await page.getByRole('option', { name: E.FILTER, exact: true }).click(); await page.waitForTimeout(1500); }
    await snap('filtered');
    if (!E.NOSUBMIT) {
      await ad.getByRole('button', { name: 'Copy and assign' }).click(); await page.waitForTimeout(3000);
      console.log('[after copy] ' + (await lines(page.locator('body'), /assign|copied|skipp|restored/i)).slice(0, 8).join(' | '));
      await snap('assigned');
    }
  }
  // R4.6 setup: mark PRESENT / ABSENT (comma lists of names) and Save attendance.
  if (STEP === 'attend') {
    await openRef();
    const det = page.getByRole('dialog', { name: TITLE, exact: true });
    for (const [k, list] of [['Present', E.PRESENT], ['Absent', E.ABSENT]]) for (const nm of (list || '').split(',').map((s) => s.trim()).filter(Boolean)) {
      await det.getByRole('row', { name: new RegExp(rx(nm) + '\\b') }).getByRole('button', { name: k, exact: true }).click(); await page.waitForTimeout(500);
    }
    await snap('marked');
    await det.getByRole('button', { name: 'Save attendance' }).click(); await page.waitForTimeout(2500);
    const c = page.getByRole('alertdialog').or(page.getByRole('dialog').filter({ hasNotText: 'Assignees (' })).last();
    if (await c.isVisible().catch(() => false)) { console.log('[confirm] ' + (await lines(c)).join(' | ')); const yb = c.getByRole('button', { name: /^(Save|Yes|Confirm)/ }).last(); if (await yb.count()) { await yb.click(); await page.waitForTimeout(2500); } }
    await snap('saved');
    console.log('[rows] ' + (await lines(det, /QA Bulk|PRESENT|saved/i)).join(' | '));
  }
  // R4.8: remove AGENT from the refresher (confirming), then show removed rows.
  if (STEP === 'remove') {
    await openRef();
    const det = page.getByRole('dialog', { name: TITLE, exact: true });
    await det.getByRole('button', { name: 'Remove ' + E.AGENT, exact: true }).click();
    await page.waitForTimeout(1500);
    const c = page.getByRole('alertdialog').or(page.getByRole('dialog').filter({ hasNotText: 'Assignees (' })).last();
    if (await c.isVisible().catch(() => false)) {
      console.log('[confirm] ' + (await lines(c)).join(' | ')); await snap('confirm');
      const yb = c.getByRole('button', { name: /^Remove/ }).last(); if (await yb.count()) await yb.click();
      await page.waitForTimeout(2500);
    }
    await det.getByRole('button', { name: /^Show removed/ }).or(det.getByRole('checkbox', { name: /Show removed/ })).first().click().catch(() => {});
    await page.waitForTimeout(1500); await snap('removed');
    console.log('[rows] ' + (await lines(det, /QA Bulk|Removed|Restored/)).join(' | '));
  }
  // R4.9: open Edit; NEWTIME changes session SESS (1-based) time; REMOVE=1 removes that session; then save and confirm.
  if (STEP === 'edit') {
    await openRef();
    const det = page.getByRole('dialog', { name: TITLE, exact: true });
    await det.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.waitForTimeout(2000);
    const ed = page.getByRole('dialog').last();
    await snap('edit-open');
    const k = +(E.SESS || 2) - 1;
    if (E.NEWTIME) { await ed.getByRole('textbox', { name: 'Time' }).nth(k).fill(E.NEWTIME); }
    if (E.REMOVE) {
      const rm = ed.getByRole('button', { name: /remove session|cancel session|delete session|^Remove$/i });
      console.log('[remove buttons] ' + (await rm.allInnerTexts()).join(' | ') + ' / labels: ' + (await rm.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).join(' | '));
      await rm.nth(k).click(); await page.waitForTimeout(1000);
    }
    await snap('edited');
    await ed.getByRole('button', { name: /^Save( draft| changes)?$/ }).first().click();
    await page.waitForTimeout(2000);
    for (let i = 0; i < 2; i++) {
      const c = page.getByRole('alertdialog').or(page.getByRole('dialog').filter({ hasNotText: 'Assignees (' }).filter({ hasNotText: 'Objective' })).last();
      if (!(await c.isVisible().catch(() => false))) break;
      console.log('[prompt] ' + (await lines(c)).join(' | ')); await snap('prompt-' + i);
      const yb = c.getByRole('button', { name: new RegExp(E.CONFIRM || '(email|notify|save|yes|send)', 'i') }).last();
      console.log('[click] ' + await yb.innerText().catch(() => 'none'));
      if (!(await yb.count())) break; await yb.click(); await page.waitForTimeout(2500);
    }
    await snap('saved');
    console.log('[after] ' + (await lines(page.locator('body'), /session|email|changed|cancel|saved|notif/i)).slice(0, 15).join(' | '));
  }
  // Click a detail-page action (ACT regex) TIMES times, confirming each dialog; logs toasts/messages.
  if (STEP === 'act') {
    await openRef();
    const det = page.getByRole('dialog', { name: TITLE, exact: true });
    for (let i = 1; i <= +(E.TIMES || 1); i++) {
      const b = det.getByRole('button', { name: new RegExp(E.ACT) }).first();
      console.log(`[${i}] button "${await b.innerText().catch(() => '?')}" disabled=${await b.isDisabled().catch(() => '?')} title=${await b.getAttribute('title').catch(() => '')}`);
      if (await b.isDisabled().catch(() => true)) { await snap('disabled-' + i); continue; }
      await b.click(); await page.waitForTimeout(1500);
      const conf = page.getByRole('alertdialog').or(page.getByRole('dialog').filter({ hasNotText: 'Assignees (' })).last();
      if (await conf.isVisible().catch(() => false)) {
        console.log(`[${i} confirm] ` + (await lines(conf)).join(' | '));
        await snap('confirm-' + i);
        const yb = conf.getByRole('button', { name: new RegExp(E.CONFIRM || '^(Send|Remind|Yes|Confirm|Save|Resend)') }).last();
        if (await yb.count()) await yb.click();
      }
      await page.waitForTimeout(2500);
      console.log(`[${i} after] ` + (await lines(page.locator('body'), /remind|sent|skipp|inactive|12|hour|already|email/i)).slice(0, 10).join(' | '));
      await snap('after-' + i);
    }
  }
  fs.writeFileSync(path.join(OUT, `r4_${TAG}_api.txt`), api.join('\n'));
  await context.close();
});
