const fs=require('fs');const F='../../../artifacts/refresher-phase5-part4-rerun.html';let h=fs.readFileSync(F,'utf8');
const re=/(<script type="application\/json" id="data">)([\s\S]*?)(<\/script>)/;const m=h.match(re);const D=JSON.parse(m[2]);
const S2=JSON.parse(fs.readFileSync('shots2.json','utf8'));
const C=id=>D.cases.find(c=>c.id===id);
const MB='No mailbox exists on dev, so a delivered mail cannot be read. Re-checked on 16 Dec (evening); kept Blocked for the same reason.';
const OUTAGE='Retest on 16 Dec (evening) could not run: the dev user directory returned 503 DIRECTORY_UNAVAILABLE on cohort preview, agent lists and assigning, for over 15 minutes, so nothing could be assigned or previewed. The result above is unchanged from the first re-run.';
// R1.4
const r14=C('R1.4');r14.verdict='Pass';r14.bug='';
r14.actual='Retested with a Mool admin login (shubham@, roles Academy Admin + Trainer + Onboarding; has 5 workspaces incl. Traya, so it is not Mool-only). Picked workspace "mool" and opened /admin/refreshers with the Academy Admin role: the page shows "Traya only: Refreshers are available in the Traya workspace only in this version. Switch to Traya to manage them." (screenshot). The sidebar has no Refreshers item. API in Mool: trainings, cohorts and cohort preview all return 403 "Refreshers is for trainers and academy admins", with the Admin role and with the Trainer role. With the default Onboarding role the page shows the generic "This is a trainer area" notice instead. Not covered: BUG-001 (a Mool-ONLY admin entering Traya), because this account also has Traya; that manual Fail from 9 Dec still stands.';
// R3.2
const r32=C('R3.2');
r32.actual='Size and type rules work; NO file can be uploaded. Tested in the real Academy page (Refresher Trainer2, Edit draft > Upload video or document) with real files, and by API.\n'+
'UI uploads (all blocked): 1) PDF 20 KB, 2) MP4 1 MB, 3) MOV 1 MB, 4) PPTX 1 MB, 5) PPT 1 MB, 6) WebM 1 MB, 7) PDF exactly 50 MB, 8) MP4 exactly 500 MB, 9) MP4 105 MB (multipart, 100 MB+ video): each ends with "the upload was blocked or the connection dropped ... storage CORS may be misconfigured" plus Retry; the browser console shows the S3 PUT blocked by CORS (net::ERR_FAILED). No progress bar was ever shown and no material was attached.\n'+
'Limits and type (work): 10) PDF 51 MB refused in the page, "is larger than 50 MB"; 11) PPTX 51 MB refused the same way; 12) MP4 501 MB refused, "is larger than 500 MB"; 13) .exe refused, "Only MP4, WebM or MOV video, PDF or PowerPoint files can be uploaded".\n'+
'API: upload URL issued for pdf, mp4, mov, pptx; 51 MB document and 501 MB video get 413; 105 MB video starts a multipart upload with 11 parts. S3 preflight from the Academy origin returns 403 for all four types. Cause: bucket traya-dev-images has no CORS rule for https://traya-academy.dev.hav-g.in (BUG-007, not fixed). Not tested: a 100 MB+ upload finishing and its progress bar, because every upload is blocked.';
// R5.3
C('R5.3').actual+=' Retest 16 Dec (evening): uploads are still blocked by S3 CORS (see R3.2), so there is still no file material to play, open or download; the Android app still needs a manual check. Kept Blocked.';
for(const id of ['R4.9','R4.10','R4.11','R5.5'])C(id).actual+=' '+MB;
for(const id of ['R2.2','R2.5','R4.2'])C(id).actual+=' '+OUTAGE;
// bug 001 + 007 wording
const b1=D.bugs.find(b=>b.id==='BUG-001');b1.actual='Not re-run: a Mool login was tried on 16 Dec (shubham@, five workspaces including Traya), which is not a Mool-only admin, so it cannot show this bug. The Mool side of R1.4 passes (see R1.4). The manual result from 9 Dec stands and the bug stays open.';
const b7=D.bugs.find(b=>b.id==='BUG-007');b7.steps=['R3.2','R5.3'];b7.actual+=' Re-checked on 16 Dec (evening) in the real page with pdf, mp4, mov, pptx, ppt, webm, 50 MB, 105 MB and 500 MB files: all blocked the same way.';
// shots
for(const [k,v] of Object.entries(S2.map)){D.shots[k]=v;}Object.assign(D.files,S2.files);
// counts
D.cnt={};D.cases.forEach(c=>D.cnt[c.verdict]=(D.cnt[c.verdict]||0)+1);console.log(D.cnt);
h=h.replace(re,(_,a,_b,c)=>a+JSON.stringify(D).replace(/</g,'\\u003c')+c);
const rep=(a,b)=>{if(!h.includes(a))throw new Error('missing '+a.slice(0,50));h=h.replace(a,()=>b);};
rep('<b>29 pass, 4 fail, 6 blocked.</b>','<b>30 pass, 4 fail, 5 blocked</b> (after the blocked and failed steps were retested on 16 Dec evening: R1.4 now passes with a Mool admin login; R3.2 is detailed below; R2.2, R2.5 and R4.2 could not be retested because the dev user directory was down, 503; R4.9, R4.10, R4.11, R5.3 and R5.5 stay Blocked because dev has no mailbox or file uploads).');
rep('<li>mooladmin@ was not used, as you asked.','<li>Mool admin retest (R1.4): shubham@ with password "Password" (five workspaces). mooladmin@ was not used.');
fs.writeFileSync(F,h);console.log('ok',h.length);
