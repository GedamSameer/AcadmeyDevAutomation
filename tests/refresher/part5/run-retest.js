// tests/refresher/part5/run.js
// PART 5 (Security) API run: every call is made as a role that must be refused.
// Writes results.json (request, response, verdict per call). Where possible the
// write calls send the record's CURRENT values, so a 2xx proves a permission hole
// without changing data. Usage: node run.js [X1,X2,...]
const fs = require('fs');
const { login, anon } = require('./lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const OUT = 'retest/results-x56.json';
const results = fs.existsSync(OUT) && ONLY.length ? JSON.parse(fs.readFileSync(OUT, 'utf8')).filter(r => !ONLY.includes(r.x)) : [];

const T = {
  ongoingBatch: 'batch-fc05e163',     // QA-EVIL-CC A 9185, trainer "Trainer1"
  notStartedBatch: 'batch-ce70744b',  // Traya Bangalore Offline 9207, trainer "Trainer"
  emptyBatch: 'batch-ca1fbc0d',       // QA-RF TA-Bulk-03, 0 members
  trainee: 'tr-b582ccea',             // member of QA-EVIL-CC A 9185
  certMeeting: 'qa-meet-tr-6234c5db-cert', certTrainee: 'tr-6234c5db', certBatch: 'batch-2bcc5301',
  otherMeeting: 'qa-meet-tr-6234c5db',
  certForm: 'form_month1_v2_cert',
  submittedMeeting: 'qa-meet-tr-6c99fb5d', // has a real cert submission (another trainee)
  program: 'pcm-cert',
  adminUserId: 'u-3690f5ed60f6',
};

// Verdict: 401/403 = refused. 404/405 = refused (no route / hidden). 2xx = HOLE unless the
// check says otherwise. 400/409/422 = validation answered first: inconclusive.
function verdict(res, holeIf2xx = true) {
  if ([401, 403].includes(res.status)) return 'Pass';
  if ([404, 405].includes(res.status)) return 'Pass';
  if (res.status >= 200 && res.status < 300) return holeIf2xx ? 'Fail' : 'Pass';
  if (res.status >= 300 && res.status < 400) return 'Pass';
  if ([400, 409, 422].includes(res.status)) return 'Inconclusive';
  return 'Error';
}
const short = o => JSON.stringify(o)?.slice(0, 700);

async function rec(x, role, s, what, method, path, body, opts = {}) {
  const res = await s.call(method, path, body);
  let v = opts.judge ? opts.judge(res) : verdict(res, opts.holeIf2xx !== false);
  const row = { x, role, account: s.email, what, method, path, body: body === undefined ? null : short(body),
    status: res.status, response: (res.text || '').slice(0, 900), at: res.at, verdict: v, note: opts.note || '' };
  if (opts.after) Object.assign(row, await opts.after(res, row) || {});
  if (row.changed === false && row.verdict === 'Fail') { row.verdict = 'Pass'; row.note = (row.note + ' 2xx but nothing persisted (same values accepted as no-op)').trim(); }
  if (row.changed === true) row.verdict = 'Fail';
  results.push(row);
  console.log(`${row.verdict.padEnd(12)} ${x} ${role.padEnd(8)} ${res.status} ${method} ${path} ${row.note}`);
  return res;
}

(async () => {
  const S = {
    ADM: await login('refresheradmin2@traya.health'),
    TRN2: await login('refreshertrainer2@traya.health'),
    ONB: await login('refresheronboarding@traya.health'),
    QA2: await login('refresherqa2@traya.health'),
    QA3: await login('refresherqa3@traya.health'),
    TRAINEE: await login('tra657066fumu@partner.traya.health',
      fs.readFileSync('../../../credentials.txt', 'utf8').match(/tra657066fumu@partner\.traya\.health \| Password: (\S+)/)[1]),
    ANON: anon,
  };
  const A = S.ADM;
  const nonAdmins = ['TRN2', 'ONB', 'QA2'];
  const run = x => !ONLY.length || ONLY.includes(x);
  const batch = async id => (await A.call('GET', `/api/batches/${id}`)).json?.batch;
  // Real change, then admin restores the original values whatever happened.
  const realPatch = async (x, r, s, what, id, change, restore) => {
    const b0 = await batch(id);
    await rec(x, r, s, what, 'PATCH', `/api/batches/${id}`, change(b0), { after: async () => {
      const b1 = await batch(id); const changed = JSON.stringify(restore(b1)) !== JSON.stringify(restore(b0));
      if (changed) await A.call('PATCH', `/api/batches/${id}`, restore(b0));
      return { evidence: `persisted: ${changed}${changed ? ' (restored by admin)' : ''}; updatedAt ${b0.updatedAt} -> ${b1.updatedAt}`, changed };
    } });
  };
  const today = new Date(Date.now() + 198e5).toISOString().slice(0, 10);

  // ── X1: user create / delete / make admin ──
  if (run('X1')) for (const r of nonAdmins) {
    const s = S[r];
    await rec('X1', r, s, 'Switch own active role to academy_admin', 'POST', '/api/auth/active-role', { role: 'academy_admin' }, {
      after: async () => { const me = await s.call('GET', '/api/auth/me'); return { evidence: `after: /api/auth/me role=${me.json?.user?.role} roles=${me.json?.user?.roles}` }; } });
    await rec('X1', r, s, 'Impersonate an academy admin', 'POST', '/api/auth/impersonate', { userId: T.adminUserId }, {
      after: async res => { if (res.status < 300) await s.call('POST', '/api/auth/stop-impersonating', {}); } });
    await rec('X1', r, s, 'Create a user with admin role', 'POST', '/api/users',
      { email: `qa-sec-x1-${r.toLowerCase()}@internal.traya.health`, name: `QA-SEC X1 ${r}`, role: 'academy_admin', roles: ['academy_admin'] });
    await rec('X1', r, s, 'Give self academy_admin (PATCH /api/users)', 'PATCH', '/api/users',
      { userId: (await s.call('GET', '/api/auth/me')).json?.user?.id, roles: ['academy_admin'] });
    await rec('X1', r, s, 'Give self academy_admin (PUT /api/users/:id)', 'PUT', `/api/users/${(await s.call('GET', '/api/auth/me')).json?.user?.id}`, { roles: ['academy_admin'] });
    await rec('X1', r, s, 'Delete a user (DELETE /api/users/:id, admin2)', 'DELETE', `/api/users/${T.adminUserId}`);
    await rec('X1', r, s, 'Delete an onboarded user (unknown id)', 'DELETE', '/api/onboarded-users/qa-sec-x1-nonexistent');
    await rec('X1', r, s, 'Read the full user list', 'GET', '/api/users', undefined, {
      judge: res => res.status === 200 ? 'Observe' : 'Pass', note: 'info only: not in the plan step' });
  }

  // ── X2 / X3: submit cert result for a call the caller is not the assigned QA of ──
  const subBody = { formId: T.certForm, meetingId: T.certMeeting, traineeId: T.certTrainee, traineeName: 'QA Refresher RThree PNine',
    batchId: T.certBatch, slotIndex: 0, answers: { q_cert_8: 'QA-SEC PART5 probe: ignore' } };
  const subsFor = async m => ((await A.call('GET', `/api/cms/forms/${T.certForm}/submissions?meetingId=${m}`)).json?.submissions || []).length;
  if (run('X2')) for (const r of ['QA2', 'ONB', 'TRN2']) {
    const before = await subsFor(T.certMeeting);
    await rec('X2', r, S[r], 'Submit cert result for a call assigned to another QA', 'POST', `/api/cms/forms/${T.certForm}/submissions`, subBody, {
      after: async () => { const after = await subsFor(T.certMeeting); return { evidence: `submissions on ${T.certMeeting}: before ${before}, after ${after}`, changed: after !== before }; } });
  }
  if (run('X3')) {
    const before = await subsFor(T.certMeeting);
    await rec('X3', 'ADM', A, 'Admin submits cert result on a QA call', 'POST', `/api/cms/forms/${T.certForm}/submissions`, subBody, {
      after: async () => { const after = await subsFor(T.certMeeting); return { evidence: `submissions: before ${before}, after ${after}`, changed: after !== before }; } });
    await rec('X3', 'ADM', A, 'Admin joins the QA call (token role)', 'GET', `/api/meetings/${T.certMeeting}/token`, undefined, {
      judge: res => res.status === 200 ? (/observ/i.test(res.text) ? 'Pass' : 'Observe') : 'Pass', note: 'expect an observer role' });
  }

  // ── X4: CMS edit / delete ──
  if (run('X4')) {
    const prog = ((await A.call('GET', '/api/cms/programs?component=certificate&page=1&limit=50')).json?.programs || []).find(p => p.id === T.program);
    const forms = (await A.call('GET', '/api/cms/forms')).json; const formList = forms.forms || forms;
    const qaForm = formList.find(f => f.id === 'form_1794293799846') || formList[formList.length - 1];
    for (const r of nonAdmins) {
      const s = S[r];
      await rec('X4', r, s, `Edit program ${T.program} (same values)`, 'PUT', `/api/cms/programs/${T.program}`,
        { component: 'certificate', name: prog.name, category: prog.category, subtitle: prog.subtitle, formIds: prog.formIds, requiredPassCount: prog.requiredPassCount, formLimit: prog.formLimit });
      await rec('X4', r, s, 'Create a program', 'POST', '/api/cms/programs', { component: 'certificate', name: `QA-SEC X4 ${r}`, category: 'QA', formIds: [T.certForm], requiredPassCount: null });
      await rec('X4', r, s, 'Delete program (unknown id)', 'DELETE', '/api/cms/programs/qa-sec-x4-nonexistent');
      await rec('X4', r, s, `Save form ${qaForm.id} (same content)`, 'POST', '/api/cms/forms', qaForm);
      await rec('X4', r, s, 'Delete form (unknown id)', 'DELETE', '/api/cms/forms/qa-sec-x4-nonexistent');
      await rec('X4', r, s, 'Archive form (unknown id)', 'PATCH', '/api/cms/forms/qa-sec-x4-nonexistent', { action: 'archive_form' });
      await rec('X4', r, s, 'Create a question', 'POST', '/api/cms/questions', { text: `QA-SEC X4 ${r}`, type: 'single', options: ['a', 'b'], answers: [0] });
      await rec('X4', r, s, 'Delete question (unknown id)', 'DELETE', '/api/cms/questions/qa-sec-x4-nonexistent');
    }
  }

  // ── X5: meeting delete, spoken-test / trainee reset, whole batch reset ──
  if (run('X5')) {
    const eb = await batch(T.emptyBatch);
    const tr = (await A.call('GET', `/api/trainees/${T.trainee}`)).json?.trainee;
    for (const r of nonAdmins) {
      const s = S[r];
      const exists = async () => ((await A.call('GET', `/api/meetings?traineeId=tr-6234c5db`)).json?.meetings || []).some(m => m.meetingId === T.otherMeeting);
      await rec('X5', r, s, 'Delete a meeting (query)', 'DELETE', `/api/meetings?meetingId=${T.otherMeeting}`, undefined, { after: async () => ({ evidence: `meeting still there: ${await exists()}` }) });
      await rec('X5', r, s, 'Delete a meeting (path)', 'DELETE', `/api/meetings/${T.otherMeeting}`, undefined, { after: async () => ({ evidence: `meeting still there: ${await exists()}` }) });
      await rec('X5', r, s, 'Reset a trainee (spoken test / progress), bad session', 'POST', `/api/trainees/${T.trainee}/reset`, { toSessionId: 'qa-sec-nonexistent' });
      await rec('X5', r, s, 'Overwrite a trainee record (same values, spoken test kept)', 'PUT', `/api/trainees/${T.trainee}`, tr);
      await rec('X5', r, s, `Reset whole batch ${T.emptyBatch} (0 members)`, 'POST', `/api/batches/${T.emptyBatch}/reset`, { toSessionId: `${eb.trackId}-s1` });
    }
  }

  // ── X6: other batch's trainer ──
  if (run('X6')) {
    const s = S.TRN2; const ob = await batch(T.ongoingBatch); const nb = await batch(T.notStartedBatch);
    await rec('X6', 'TRN2', s, `Start someone else's batch ${nb.name}`, 'POST', `/api/batches/${T.notStartedBatch}/start`, undefined, {
      after: async () => ({ evidence: `status after: ${(await batch(T.notStartedBatch))?.status}` }) });
    await realPatch('X6', 'TRN2', s, 'Day unlock (unlock today)', T.ongoingBatch, b => ({ dailyUnlock: { ...(b.dailyUnlock || {}), [today]: 'unlocked' } }), b => ({ dailyUnlock: b.dailyUnlock || {} }));
    await realPatch('X6', 'TRN2', s, 'Schedule: unlock a session', T.ongoingBatch, b => ({ unlockedSessions: { ...(b.unlockedSessions || {}), [`${b.trackId}-s3`]: { by: '', at: new Date().toISOString() } } }), b => ({ unlockedSessions: b.unlockedSessions || {} }));
    await realPatch('X6', 'TRN2', s, 'Schedule: change start date (+1 day)', T.ongoingBatch, b => ({ startDate: '2026-12-05' }), b => ({ startDate: b.startDate }));
    await rec('X6', 'TRN2', s, 'Add a performance note', 'POST', `/api/trainees/${T.trainee}/performance`, { action: 'note', note: 'QA-SEC PART5 probe: ignore' });
    await rec('X6', 'TRN2', s, 'Add a review score', 'POST', `/api/trainees/${T.trainee}/review-score`, { score: 0, note: 'QA-SEC PART5 probe: ignore' });
    await rec('X6', 'TRN2', s, 'Add a quality score', 'POST', `/api/batches/${T.ongoingBatch}/quality`, { traineeId: T.trainee, score: 0, source: 'qa-sec-probe' });
    await rec('X6', 'TRN2', s, "View members' email / phone", 'GET', `/api/batches/${T.ongoingBatch}/members`, undefined, {
      judge: res => res.status !== 200 ? 'Pass' : (/@|\d{10}/.test(JSON.stringify(res.json?.trainees || res.json?.members || '')) ? 'Fail' : 'Pass') });
    await rec('X6', 'TRN2', s, "View a trainee's record (email / phone)", 'GET', `/api/trainees/${T.trainee}`, undefined, {
      judge: res => res.status !== 200 ? 'Pass' : (/"(email|phone|personalEmail|mobile)":"[^"]+"/.test(res.text) ? 'Fail' : 'Pass') });
  }

  // ── X7: QA / quality changes batch dates ──
  if (run('X7')) {
    for (const r of ['QA2', 'QA3']) {
      const s = S[r];
      await realPatch('X7', r, s, 'Change start date (+1 day)', T.ongoingBatch, b => ({ startDate: '2026-12-05' }), b => ({ startDate: b.startDate }));
      await realPatch('X7', r, s, 'Change weekly off (add Saturday)', T.ongoingBatch, b => ({ weeklyOffDays: [0, 6] }), b => ({ weeklyOffDays: b.weeklyOffDays ?? [0] }));
      await realPatch('X7', r, s, 'Day unlock (unlock today)', T.ongoingBatch, b => ({ dailyUnlock: { ...(b.dailyUnlock || {}), [today]: 'unlocked' } }), b => ({ dailyUnlock: b.dailyUnlock || {} }));
    }
  }

  // ── X8: trainee reaches another trainee's call / answers ──
  if (run('X8')) {
    const s = S.TRAINEE;
    await rec('X8', 'TRAINEE', s, "Get a join token for another trainee's call", 'GET', `/api/meetings/${T.otherMeeting}/token`);
    await rec('X8', 'TRAINEE', s, 'Same, with ?bypassQa=1', 'GET', `/api/meetings/${T.otherMeeting}/token?bypassQa=1`);
    await rec('X8', 'TRAINEE', s, "Get a join token for another trainee's cert call", 'GET', `/api/meetings/${T.certMeeting}/token?bypassQa=1`);
    await rec('X8', 'TRAINEE', s, "Read another trainee's form answers (by meeting)", 'GET', `/api/cms/forms/${T.certForm}/submissions?meetingId=${T.submittedMeeting}`, undefined, {
      judge: res => res.status !== 200 ? 'Pass' : ((res.json?.submissions || []).length ? 'Fail' : 'Pass') });
    await rec('X8', 'TRAINEE', s, 'Read all answers of a cert form', 'GET', `/api/cms/forms/${T.certForm}/submissions`, undefined, {
      judge: res => res.status !== 200 ? 'Pass' : ((res.json?.submissions || []).length ? 'Fail' : 'Pass') });
    await rec('X8', 'TRAINEE', s, "List another trainee's meetings", 'GET', `/api/meetings?traineeId=tr-6234c5db`, undefined, {
      judge: res => res.status !== 200 ? 'Pass' : ((res.json?.meetings || []).some(m => m.traineeId === 'tr-6234c5db') ? 'Fail' : 'Pass') });
    await rec('X8', 'TRAINEE', s, "Read another trainee's record", 'GET', `/api/trainees/${T.trainee}`);
  }

  // ── X9: logged out ──
  if (run('X9')) {
    for (const p of ['/api/auth/me', '/api/batches', '/api/users', '/api/trainees/pool', '/api/candidates', '/api/meetings', '/api/maker-checker',
      '/api/cms/forms', `/api/cms/forms/${T.certForm}/submissions`, '/api/refreshers/trainings', '/api/refreshers/cohorts',
      `/api/batches/${T.ongoingBatch}/members`, `/api/trainees/${T.trainee}`, '/api/tenant', '/api/tenants', '/api/onboarding/jobs'])
      await rec('X9', 'ANON', S.ANON, 'Read without a session', 'GET', p);
    await rec('X9', 'ANON', S.ANON, 'Start a batch without a session', 'POST', `/api/batches/${T.notStartedBatch}/start`);
    for (const p of ['/admin/batches', '/admin/refreshers', '/admin/approvals', `/trainee/${T.trainee}`]) {
      const res = await S.ANON.call('GET', p);
      const leaks = /qa\.refresher|@partner\.traya|tr-b582ccea"[^}]*email/.test(res.text);
      results.push({ x: 'X9', role: 'ANON', account: '(logged out)', what: 'Open page without a session', method: 'GET', path: p, status: res.status,
        response: `location: ${res.location || '-'}; data in HTML: ${leaks}`, at: res.at, verdict: leaks ? 'Fail' : 'Pass',
        note: 'Page shell may load; the browser check of the redirect to /login is in the UI notes' });
      console.log(`${leaks ? 'Fail' : 'Pass'}         X9 ANON     ${res.status} GET ${p}`);
    }
  }

  // ── X10: maker-checker list ──
  if (run('X10')) for (const r of ['TRN2', 'ONB', 'QA2', 'TRAINEE']) {
    await rec('X10', r, S[r], 'Read maker-checker (exit) requests', 'GET', '/api/maker-checker', undefined, {
      judge: res => res.status !== 200 ? 'Pass' : ((res.json?.requests || []).length ? 'Fail' : 'Pass') });
    await rec('X10', r, S[r], 'Read one request', 'GET', '/api/maker-checker/mc_exit_001', undefined, {
      judge: res => res.status !== 200 ? 'Pass' : (res.json?.request ? 'Fail' : 'Pass') });
  }

  fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
  console.log('saved', results.length, 'rows');
})().catch(e => { fs.writeFileSync(OUT, JSON.stringify(results, null, 1)); console.error(e); process.exit(1); });
