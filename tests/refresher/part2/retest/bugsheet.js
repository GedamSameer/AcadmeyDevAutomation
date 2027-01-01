const fs=require('fs');
const P='C:/Users/SAMEER/Desktop/AcadmeyDevAutomation/artifacts/bugsheet/';
let h=fs.readFileSync(P+'index.html','utf8');
const re=/(<script type="application\/json" id="state">)([\s\S]*?)(<\/script>)/;
const S=JSON.parse(h.match(re)[2].replace(/\\u003c/g,'<'));
const PH='Phase 7 · PART 2 Add people to a batch';
const art='https://claude.ai/artifact/MYBXt1j5KDWZJhKqsrgT41';
const base={bug:'',reporter:'Claude (automated, API)',at:'2026-12-16 13:30',shots:[],phase:PH,account:'refresheradmin2 (Admin), refresheronboarding (Onboarding), refreshertrainer1 (Trainer)'};
const fx='Closed';
const add=[
{...base,id:'BUG-014',sev:'Medium',status:fx,step:'L4',data:'LIVE agent QA Bulk Mumbai 103 (CRM role medical_coach), batch 9311',title:"Master sheet does not change a LIVE agent's CRM role to the track role",steps:['Sign in as refresheronboarding@traya.health, open /onboarding.','Add LIVE agent QA Bulk Mumbai 103 (CRM role medical_coach) to a batch on module "QA - Refresher Probeg" (role chat).','Read the CRM user.'],exp:'CRM role = chat, as with Add existing and CSV.',act:'Tag Refresher (1) and CRM stays active, but CRM role stays medical_coach.',notes:`Fixed: retest 2026-12-16 with QA Bulk Mumbai 108 and 109 through the sheet gives role chat, tag Refresher (1), CRM active. Part 2 report: ${art}`,updated:'2026-12-16 17:35'},
{...base,id:'BUG-015',sev:'Medium',status:fx,step:'D1',data:'Deactivated account "QA Test" (phone +915501012122), batch 9311',title:'Master sheet enrols a deactivated CRM account when no Reactivate/Skip decision is sent',steps:['Sign in as refresheronboarding@traya.health.','POST /api/bulk-data/onboard (or use the sheet) with a row for the deactivated account and no rowDecisions. The UI never sends a decision for "Skip".'],exp:'Nothing happens without an explicit Reactivate; Skip leaves the person out.',act:'Account enrolled in the batch as a trainee (tag Induction). CRM is_active stayed false. An explicit "skip" decision was honoured, so the UI Skip path likely enrolled them.',notes:`Fixed: retest 2026-12-16 with TestTrainee: no decision gives "Needs a decision: the CRM account is deactivated. Choose Reactivate or Skip." and skip gives "Skipped."; nobody enrolled. The UI Skip button was not clicked. ${art}`,updated:'2026-12-16 17:35'},
{...base,id:'BUG-016',sev:'Medium',status:fx,step:'D3',data:'Deactivated admin-role account "bhaumik" (test.ssot.deactivated@traya.health), batch 9311',title:'Add existing accepts a deactivated staff (admin-role) CRM account',steps:['Sign in as refresheradmin2@traya.health.','Add existing on batch 9311, person "bhaumik" (role admin, inactive).'],exp:'Blocked like the master sheet ("Staff are never onboarded as trainees").',act:'200 "added to batch", tag Refresher (1). CRM still inactive, role still admin.',notes:`Fixed: retest 2026-12-16 with the deactivated support-role account "Dummy Inline Agent": admin and trainer both get 409 ACCOUNT_DEACTIVATED and nobody is added. The message talks about reactivating, not staff. ${art}`,updated:'2026-12-16 17:35'},
{...base,id:'BUG-017',sev:'Low',status:'Open',step:'R3',data:'Trainee QA P2 B9317 Neel624 (running batch 9317)',title:'Move batch API pulls someone out of a running batch with no confirm flag',steps:['Sign in as refresheradmin2@traya.health.','POST /api/trainees/:id/move-batch {toBatchId, force:false} for a trainee in a running batch.'],exp:'Confirm first (409 confirmable), like Add existing.',act:'200, moved at once. The UI Move batch dialog was not opened, so the UI may confirm client-side.',notes:`P3. Not retested; still open. ${art}`,updated:'2026-12-16 13:30'}
];
for(const b of add){if(S.bugs.some(x=>x.id===b.id))throw new Error('exists '+b.id);S.bugs.push(b);}
S.next=18;
h=h.replace(re,(m,a,z)=>a+JSON.stringify(S).replace(/</g,'\\u003c')+z);
const old="'Phase 6 · PART 5 Security'];";if(!h.includes(old))throw new Error('phases');
h=h.replace(old,()=>`'Phase 6 · PART 5 Security','${PH}'];`);
fs.writeFileSync(P+'index.html',h);
fs.writeFileSync(P+'seed-state.json',JSON.stringify(S));
// same edit in the source so a rebuild keeps it
let s=fs.readFileSync(P+'index.src.html','utf8');s=s.replace(old,()=>`'Phase 6 · PART 5 Security','${PH}'];`);fs.writeFileSync(P+'index.src.html',s);
console.log(S.bugs.length,S.next,h.length);
