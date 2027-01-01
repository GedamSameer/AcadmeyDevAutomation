// tests/refresher/r2-cohort.spec.js
// Phase 5 R2 (cohorts) as admin. STEP selects what to do:
//   probe   – R2.1 validation + live preview for role/level/location/house combos (no save)
// Evidence: tests/test-data/refresher/evidence/r2_<STEP>_*.png|aria.yml, r2_<STEP>_api.txt
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { BASE_URL } = require('../support/config');
const E = process.env;
const STEP = E.STEP || 'probe';
const OUT = path.join(__dirname, '..', 'test-data', 'refresher', 'evidence');
const AUTH = path.join(__dirname, '..', 'test-data', '.auth', `${E.PROBE_ROLE || 'refadmin1'}.json`);

test(`R2 ${STEP}`, async ({ browser }) => {
  test.setTimeout(8 * 60 * 1000);
  const context = await browser.newContext({ storageState: AUTH, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const api = [];
  page.on('response', async (r) => {
    if (!/\/api\/refreshers\//.test(r.url())) return;
    if (/withCounts=true$/.test(r.url()) && r.request().method() === 'GET') return;
    let b = ''; try { b = (await r.text()).slice(0, +(E.BODY || 600)); } catch {}
    api.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '')} ${(r.request().postData() || '').slice(0, 600)} => ${b}`);
  });
  let n = 0;
  const snap = async (label) => {
    await page.waitForTimeout(1500);
    const base = path.join(OUT, `r2_${STEP}_${String(++n).padStart(2, '0')}_${label}`);
    fs.writeFileSync(`${base}.aria.yml`, await page.locator('body').ariaSnapshot());
    await page.screenshot({ path: `${base}.png`, fullPage: true });
  };
  const dlg = page.getByRole('dialog');
  const note = async (label) => {
    const txt = (await dlg.innerText().catch(() => '')).split('\n').filter((l) => /match|agent|error|required|exists|duplicate|name|filter|pick|used|lock|warn/i.test(l) && l.length < 220);
    console.log(`[${label}] ` + [...new Set(txt)].slice(0, 8).join(' | '));
  };
  const openNew = async () => {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('tab', { name: /^Cohorts/ }).click();
    await page.getByRole('button', { name: 'New cohort' }).click();
    await dlg.waitFor();
  };
  const addCombo = async (name, value) => {
    const cb = dlg.getByRole('combobox', { name });
    await cb.click(); await cb.fill(value);
    await page.waitForTimeout(600);
    const opt = page.getByRole('option', { name: value, exact: true });
    if (await opt.count()) await opt.first().click();
    const add = cb.locator('xpath=following::button[normalize-space()="Add"][1]');
    if (await add.isEnabled().catch(() => false)) await add.click();
    await page.waitForTimeout(1500);
  };

  if (STEP === 'probe') {
    await openNew();
    await dlg.getByRole('button', { name: 'Save cohort' }).click();
    await snap('save-empty'); await note('save with no name');
    await dlg.getByRole('textbox', { name: 'Name *' }).fill('QA R2 no filter');
    await dlg.getByRole('button', { name: 'Save cohort' }).click();
    await snap('save-name-only'); await note('save with name, no filter');
    await dlg.getByRole('checkbox', { name: E.ROLE || 'medical_coach', exact: true }).check();
    await page.waitForTimeout(2500); await note('role ' + (E.ROLE || 'medical_coach'));
    await addCombo('Locations (any)', 'Mumbai'); await note('+ Mumbai');
    await addCombo('Houses (any)', 'Internal'); await note('+ Internal');
    await snap('role-mumbai-internal');
    for (const lv of (E.LEVELS || '1,2,3').split(',')) {
      await dlg.getByRole('checkbox', { name: `Level ${lv}` }).check(); await page.waitForTimeout(2000); await note('+ Level ' + lv);
      await dlg.getByRole('checkbox', { name: `Level ${lv}` }).uncheck(); await page.waitForTimeout(1000);
    }
    await dlg.getByRole('button', { name: 'Cancel' }).click();
  }
  // R2.2 / R2.3: fill the cohort form (NAME, role, LEVEL, Mumbai, Internal) and save.
  if (STEP === 'create' || STEP === 'dup') {
    await openNew();
    await dlg.getByRole('textbox', { name: 'Name *' }).fill(E.NAME || 'QA PC Mumbai');
    await dlg.getByRole('checkbox', { name: E.ROLE || 'medical_coach', exact: true }).check();
    if (E.LEVEL) await dlg.getByRole('checkbox', { name: 'Level ' + E.LEVEL }).check();
    await addCombo('Locations (any)', 'Mumbai');
    await addCombo('Houses (any)', 'Internal');
    await page.waitForTimeout(2000);
    await snap('filled'); await note('filled');
    await dlg.getByRole('button', { name: 'Save cohort' }).click();
    await page.waitForTimeout(3000);
    await snap('after-save'); await note('after save');
    console.log('dialog still open: ' + await dlg.isVisible().catch(() => false));
    if (await dlg.isVisible().catch(() => false)) {
      console.log('alerts: ' + (await dlg.getByRole('alert').allInnerTexts().catch(() => [])).join(' | '));
      await dlg.getByRole('button', { name: 'Cancel' }).click();
    }
  }
  // R2.4: flags and include / exclude lists change the live preview (nothing saved).
  if (STEP === 'flags') {
    await openNew();
    await dlg.getByRole('textbox', { name: 'Name *' }).fill('QA R2 flags (not saved)');
    await dlg.getByRole('checkbox', { name: E.ROLE || 'medical_coach', exact: true }).check();
    if (!E.NOLOC) await addCombo('Locations (any)', 'Mumbai');
    await page.waitForTimeout(2000);
    const count = async () => ((await dlg.innerText()).match(/Matches ~?([\d,]+) agents?/) || [])[1] || '?';
    const out = { base: await count() };
    for (const g of ['Female prescriber', 'Consult doctor', 'Intervention doctor']) {
      const grp = dlg.getByRole('group', { name: g, exact: true });
      for (const v of ['Yes', 'No']) { await grp.getByRole('button', { name: v, exact: true }).click(); await page.waitForTimeout(2000); out[g + ' ' + v] = await count(); if (v === 'Yes') await snap(g.replace(/ /g, '-') + '-yes'); }
      await grp.getByRole('button', { name: 'Any', exact: true }).click(); await page.waitForTimeout(1500);
    }
    out.afterAny = await count();
    await dlg.getByRole('textbox', { name: 'Always include' }).fill(E.INCLUDE.split(',').join('\n'));
    await dlg.getByRole('textbox', { name: 'Always include' }).blur(); await page.waitForTimeout(2500);
    out.include = await count(); await snap('include');
    await dlg.getByRole('textbox', { name: 'Always exclude' }).fill(E.EXCLUDE.split(',').join('\n'));
    await dlg.getByRole('textbox', { name: 'Always exclude' }).blur(); await page.waitForTimeout(2500);
    out.exclude = await count(); await snap('exclude');
    await dlg.getByRole('textbox', { name: 'Always include' }).fill('nobody.qa.r2@traya.health');
    await dlg.getByRole('textbox', { name: 'Always include' }).blur(); await page.waitForTimeout(2500);
    out.unknownInclude = await count(); out.unknownMsg = (await dlg.innerText()).split('\n').filter((l) => /match|unknown|not found|exactly/i.test(l)).join(' | ');
    await snap('unknown-include');
    console.log(JSON.stringify(out));
    await dlg.getByRole('button', { name: 'Cancel' }).click();
  }
  // Look at the New refresher form (nothing saved).
  if (STEP === 'newref') {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: 'New refresher' }).click();
    await page.waitForTimeout(2500);
    await snap('new-refresher');
  }
  // R2.5 setup: a draft refresher on the cohort (never published, so nobody is emailed).
  if (STEP === 'draft') {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: 'New refresher' }).click();
    await dlg.waitFor();
    const cb = dlg.getByRole('combobox', { name: 'Cohort *' });
    if (await cb.evaluate((el) => el.tagName === 'SELECT')) await cb.selectOption({ label: E.NAME || 'QA PC Mumbai' });
    else { await cb.click(); await page.getByRole('option', { name: new RegExp('^' + (E.NAME || 'QA PC Mumbai')) }).first().click(); }
    await dlg.getByRole('textbox', { name: 'Title *' }).fill(E.TITLE || 'QA-R2 cohort lock check');
    await dlg.getByRole('textbox', { name: 'Objective *' }).fill('QA test R2.5: checks the cohort edit warning and lock. Draft only, do not publish.');
    await snap('draft-filled');
    await dlg.getByRole('button', { name: 'Save draft' }).click();
    await page.waitForTimeout(3000);
    await snap('draft-saved');
  }
  // R2.5: open Edit on the cohort, snapshot, try Save, snapshot. EDIT_CHANGE=1 also ticks Level 3.
  if (STEP === 'edit') {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('tab', { name: /^Cohorts/ }).click();
    await page.getByRole('button', { name: 'Edit ' + (E.NAME || 'QA PC Mumbai'), exact: true }).click();
    await dlg.waitFor(); await page.waitForTimeout(2000);
    await snap('edit-open');
    console.log('[edit open] ' + (await dlg.innerText()).split('\n').filter((l) => /used|refresher|lock|assign|warn|cannot|can't/i.test(l)).join(' | '));
    if (E.EDIT_CHANGE) await dlg.getByRole('checkbox', { name: 'Level 3' }).check();
    if (E.EDIT_UNDO) await dlg.getByRole('checkbox', { name: 'Level 3' }).uncheck();
    await dlg.getByRole('button', { name: /^Save/ }).click();
    await page.waitForTimeout(3000);
    await snap('edit-saved');
    const conf = page.getByRole('dialog', { name: /^Used by/ });
    if (E.CONFIRM && await conf.isVisible().catch(() => false)) {
      await conf.getByRole('button', { name: 'Save changes' }).click();
      await page.waitForTimeout(3000);
      await snap('edit-confirmed');
      console.log('[after confirm] ' + (await page.locator('body').innerText()).split('\n').filter((l) => /lock|assign|cannot|can't|saved|error|used/i.test(l) && l.length < 250).slice(0, 6).join(' | '));
    }
    const open = await dlg.first().isVisible().catch(() => false);
    console.log('[after save] dialog open=' + open + ' ' + (open ? (await dlg.innerText()).split('\n').filter((l) => /used|refresher|lock|assign|warn|cannot|can't|saved|error/i.test(l)).join(' | ') : ''));
    if (open) await dlg.getByRole('button', { name: 'Cancel' }).click().catch(() => {});
  }
  // Open a refresher (TITLE) from the Trainings list and snapshot it; ASSIGN_EXPLORE clicks the assign control.
  if (STEP === 'openref') {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: new RegExp('^' + (E.TITLE || 'QA-R2 cohort lock check')) }).first().click();
    await page.waitForTimeout(3000);
    await snap('refresher');
    if (E.CLICK) { await page.getByRole('button', { name: new RegExp(E.CLICK) }).first().click(); await page.waitForTimeout(2500); await snap('clicked'); }
  }
  // R2.5: assign one agent (AGENT) on the draft TITLE (drafts send no email).
  if (STEP === 'assign') {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('button', { name: new RegExp('^' + (E.TITLE || 'QA-R2 cohort lock check')) }).first().click();
    await page.waitForTimeout(2500);
    await page.getByRole('button', { name: 'Assign agents' }).click();
    const ad = page.getByRole('dialog', { name: /^Assign agents/ });
    await ad.getByRole('checkbox', { name: 'Select ' + (E.AGENT || 'QA Bulk Mumbai 180'), exact: true }).check();
    await snap('assign-picked');
    await ad.getByRole('button', { name: /^Assign 1 agent/ }).click();
    await page.waitForTimeout(3500);
    await snap('assigned');
  }
  // R2.6: archive the cohort, find it among archived ones, unarchive it.
  if (STEP === 'archive') {
    const nm = E.NAME || 'QA PC Mumbai';
    const cohorts = async () => { await page.goto(new URL('admin/refreshers', BASE_URL).toString()); await page.getByRole('tab', { name: /^Cohorts/ }).click(); await page.waitForTimeout(1500); };
    await cohorts();
    console.log('[before] tab=' + await page.getByRole('tab', { name: /^Cohorts/ }).innerText() + ' listed=' + await page.getByText(nm, { exact: true }).count());
    await page.getByRole('button', { name: 'Archive ' + nm, exact: true }).click();
    await page.waitForTimeout(1500);
    await snap('archive-clicked');
    const conf = page.getByRole('dialog').last();
    if (await conf.isVisible().catch(() => false)) {
      console.log('[confirm] ' + (await conf.innerText()).replace(/\n+/g, ' | ').slice(0, 300));
      await conf.getByRole('button', { name: /^Archive/ }).last().click();
      await page.waitForTimeout(2500);
    }
    await snap('archived');
    console.log('[after archive] tab=' + await page.getByRole('tab', { name: /^Cohorts/ }).innerText() + ' listed=' + await page.getByText(nm, { exact: true }).count());
    const toggles = await page.getByRole('main').getByRole('button').allInnerTexts();
    const cbs = await page.getByRole('main').getByRole('checkbox').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.closest('label')?.innerText || ''));
    console.log('[controls] ' + toggles.filter((t) => /archiv|show|all/i.test(t)).join(' | ') + ' || ' + cbs.join(' | '));
    const show = page.getByRole('main').getByRole('checkbox', { name: /archived/i }).or(page.getByRole('main').getByRole('button', { name: /archived/i })).first();
    if (await show.count()) { await show.click(); await page.waitForTimeout(2000); await snap('show-archived'); console.log('[show archived] listed=' + await page.getByText(nm, { exact: true }).count()); }
    const un = page.getByRole('button', { name: new RegExp('^(Unarchive|Restore) ' + nm) }).first();
    if (await un.count()) {
      await un.click(); await page.waitForTimeout(1500);
      // Unarchive needs no confirmation (one click).
      const c2 = page.getByRole('dialog', { name: /unarchive/i });
      if (await c2.isVisible().catch(() => false)) await c2.getByRole('button', { name: /^(Unarchive|Restore)/ }).last().click();
      await page.waitForTimeout(2500); await snap('unarchived');
      await cohorts();
      console.log('[after unarchive] tab=' + await page.getByRole('tab', { name: /^Cohorts/ }).innerText() + ' listed=' + await page.getByText(nm, { exact: true }).count());
      await snap('final');
    } else console.log('[no unarchive button found]');
  }
  // Snapshot the active cohort list and say whether NAME is in it.
  if (STEP === 'listed') {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('tab', { name: /^Cohorts/ }).click(); await page.waitForTimeout(2000);
    console.log('[listed] tab=' + await page.getByRole('tab', { name: /^Cohorts/ }).innerText() + ' listed=' + await page.getByText(E.NAME || 'QA PC Mumbai', { exact: true }).count());
    await snap('active-list');
  }
  // Open the cohort's "Preview agents" list.
  if (STEP === 'members') {
    await page.goto(new URL('admin/refreshers', BASE_URL).toString());
    await page.getByRole('tab', { name: /^Cohorts/ }).click();
    await page.waitForTimeout(1500);
    const card = page.getByText(E.NAME || 'QA PC Mumbai', { exact: true }).first()
      .locator('xpath=ancestor::*[.//button[normalize-space()="Preview agents"]][1]');
    await card.getByRole('button', { name: 'Preview agents' }).first().click();
    await page.waitForTimeout(3000);
    await snap('preview-agents');
  }
  fs.writeFileSync(path.join(OUT, `r2_${STEP}_api.txt`), api.join('\n'));
  await context.close();
});
