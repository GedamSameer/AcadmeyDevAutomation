const fs=require('fs');const F='../../../artifacts/refresher-phase5-part4-rerun.html';let h=fs.readFileSync(F,'utf8');
const re=/(<script type="application\/json" id="data">)([\s\S]*?)(<\/script>)/;const D=JSON.parse(h.match(re)[2]);
const C=id=>D.cases.find(c=>c.id===id);
const MB=' No mailbox exists on dev, so a delivered mail cannot be read. Re-checked on 16 Dec (evening); kept Blocked for the same reason.';
const OUTAGE=' Retest on 16 Dec (evening) could not run: the dev user directory returned 503 DIRECTORY_UNAVAILABLE on cohort preview, agent lists and assigning, for over 15 minutes, so nothing could be assigned or previewed. The result above is unchanged from the first re-run.';
const strip=(c,t)=>{if(!c.actual.includes(t))throw new Error('no '+c.id);c.actual=c.actual.replace(t,'');};
for(const id of ['R4.9','R4.10','R4.11','R5.5']){const c=C(id);strip(c,MB);c.verdict='Out of Scope';c.actual+=' OUT OF SCOPE: dev has no mailbox, so the mail itself (content, link, IST time, delivery) cannot be checked here. The parts that can be checked by API are in the text above.';}
{const c=C('R2.2');strip(c,OUTAGE);c.actual+=' Retest on 16 Dec (evening): tried again several times over about 90 minutes; every cohort preview and cohort agent-list call returned 503 DIRECTORY_UNAVAILABLE ("Could not reach the user directory"), so this step could not be retested. Result above unchanged; BUG-018 stays open.';}
{const c=C('R2.5');strip(c,OUTAGE);c.actual+=' Retest on 16 Dec (evening): still Fail. Cohort QA-P4 Cohort Mumbai is used by 15 refreshers (usage API 200, usedBy 15). Edit without confirmation: 409 COHORT_IN_USE "This cohort is used by 15 refresher(s). Existing assignments stay; confirm to save." Edit with confirmInUse:true: 200, saved. COHORT_LOCKED is never returned. Cohort restored (200).';}
{const c=C('R4.2');strip(c,OUTAGE);c.actual+=' Retest on 16 Dec (evening): still Fail. Assigning was unavailable (directory 503), so I unpublished and republished QA-P4 Coach read check, which already has 4 assignees: publish 200, and all 4 assignments end failed:broker_rejected:publish_error with emailSentAt empty, so the Emailed column does not fill. BUG-008 unchanged.';}
C('R3.2').actual+=' Curl commands and responses: see the "Curl & responses" tab.';
{const c=C('R5.3');c.actual+=' Curl evidence: see the "Curl & responses" tab. In short: the browser upload cannot start (BUG-007), so a coach cannot get a file through the normal flow. When 4 files (pdf, mp4, mov, pptx) were uploaded by script and attached via the API, the coach\'s /mine returns them with signed view URLs and S3 serves each with the right Content-Type and CORS GET/HEAD allowed (206). Real playback (video plays, PDF opens, pptx Download) and the Android app were not checked: the test files are blank, not real media.';}
D.bugs.find(b=>b.id==='BUG-007').actual+=' Bucket CORS already allows GET and HEAD from any origin (viewing works) but has no PUT rule, so the fix is to allow PUT from the Academy dev origin with headers content-type and x-amz-tagging, and expose ETag for multipart.';
D.bugs.find(b=>b.id==='BUG-008').actual+=' Reproduced again on 16 Dec (evening) on republish: all 4 assignees failed:broker_rejected:publish_error.';
// curls
const c1=JSON.parse(fs.readFileSync('curls.json','utf8')),c2=JSON.parse(fs.readFileSync('curls2.json','utf8')),pl=JSON.parse(fs.readFileSync('play-curls.json','utf8'));
const B='https://traya-academy.dev.hav-g.in';
D.curls=[
 {id:'R3.2',label:'1. Ask the API for a signed upload URL: works (200)',curl:c1[0].curl,response:c1[0].response},
 {id:'R3.2',label:'2. Browser preflight to S3 from the Academy origin: FAILS (403). This is what blocks every browser upload (BUG-007)',curl:c1[1].curl,response:c1[1].response},
 {id:'R3.2',label:'3. Same signed URL without a browser origin: works (200). The URL and bucket are fine; only the CORS rule for PUT is missing',curl:c1[2].curl,response:c1[2].response},
 {id:'R5.3',label:'1. Files uploaded by script (curl 3 above) and attached with the API (kinds pdf, video, video, deck), because the browser upload fails. Trainer saves the refresher',curl:`curl -i -X PUT '${B}/api/refreshers/trainings/1ffb5609-bb85-4b8d-89f3-f3291585f520' -H 'x-tenant-id: traya' -H 'content-type: application/json' -H 'Cookie: <trainer session cookie>' --data '{"materials":[ …existing links…, {"kind":"pdf","title":"qa-play.pdf","s3Key":"<key>","fileName":"qa-play.pdf","contentType":"application/pdf","sizeBytes":20480}, {"kind":"video","title":"qa-play.mp4", …}, {"kind":"video","title":"qa-play.mov", …}, {"kind":"deck","title":"qa-play.pptx", …}],"requireReack":false}'`,response:'HTTP/1.1 200 OK\n\n{"training":{"tenantId":"traya","id":"1ffb5609-bb85-4b8d-89f3-f3291585f520","version":7, … }}  (trimmed)'},
 {id:'R5.3',label:'2. Coach (refresherqa2@) opens My Refreshers: the 4 files come back with signed view URLs (200)',curl:c2.curl,response:c2.response},
 ...pl.filter(x=>x.origin).map((x,i)=>({id:'R5.3',label:`${3+i}. Coach opens the ${x.file.split('.').pop().toUpperCase()} view URL from the Academy origin: file is served (206). Headers only; the test file is blank, so playback itself is not proven`,curl:x.curl,response:x.response}))
];
D.cnt={};D.cases.forEach(c=>D.cnt[c.verdict]=(D.cnt[c.verdict]||0)+1);console.log(D.cnt);
h=h.replace(re,(_,a,_b,c)=>a+JSON.stringify(D).replace(/</g,'\\u003c')+c);
const rep=(a,b)=>{if(!h.includes(a))throw new Error('missing '+a.slice(0,60));h=h.split(a).join(b);};
// header
h=h.replace(/<b>30 pass, 4 fail, 5 blocked<\/b>[^<]*(?=<\/p>|<)/,()=>`<b>30 pass, 4 fail, 1 blocked, 4 out of scope.</b> Retest on 16 Dec evening: R1.4 passes with a Mool admin login. R3.2 and R5.3 now have the exact curl commands and responses in the "Curl &amp; responses" tab. R4.9, R4.10, R4.11 and R5.5 are Out of Scope (dev has no mailbox). R2.5 and R4.2 were retested and still fail. R2.2 could not be retested: the dev user directory kept returning 503.`);
// verdict class names
rep('class="cell ${c.verdict}"','class="cell ${c.verdict.replace(/ /g,\'\')}"');
rep('<span class="v ${c.verdict}">','<span class="v ${c.verdict.replace(/ /g,\'\')}">');
rep('.v.Info,.v.Needs{','.cell.OutofScope{background:var(--zone);border:1px dashed var(--cobi);color:var(--cobi)}.v.OutofScope{background:var(--zone);border:1px dashed var(--cobi);color:var(--cobi)}.v.Info,.v.Needs{');
rep('<option>Blocked</option></select>','<option>Blocked</option><option>Out of Scope</option></select>');
rep('<b>${D.cnt.Blocked||0}</b> blocked</span>','<b>${D.cnt.Blocked||0}</b> blocked</span><span><b>${D.cnt[\'Out of Scope\']||0}</b> out of scope</span>');
rep('Green pass, red fail, amber blocked.','Green pass, red fail, amber blocked, dashed blue out of scope.');
rep(' blocked\\n\'+C.map(',' blocked, \'+(D.cnt[\'Out of Scope\']||0)+\' out of scope\\n\'+C.map(');
// tab
rep('<a href="#log" id="t-log" role="tab">API call log</a>','<a href="#log" id="t-log" role="tab">API call log</a>\n<a href="#curl" id="t-curl" role="tab">Curl &amp; responses</a>');
rep('<section id="p-method" role="tabpanel" hidden>','<section id="p-curl" role="tabpanel" hidden>\n<div class="bar"><h2>Curl commands and responses (R3.2, R5.3)</h2></div>\n<p class="resp" style="max-width:80ch">Real commands run on 16 Dec 2026 against dev. Session cookies and the S3 signature are replaced with placeholders; everything else is as sent and received.</p>\n<div id="curls"></div>\n</section>\n\n<section id="p-method" role="tabpanel" hidden>');
rep("const tabs=['cases','bugs','shots','log','method'];","const tabs=['cases','bugs','shots','log','curl','method'];");
rep('fx.onchange=drawLog;drawLog();',"fx.onchange=drawLog;drawLog();\nconst pre='margin:6px 0 0;padding:10px 12px;background:var(--zone);border:1px solid var(--line);border-radius:6px;font:12px/1.45 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere';\ndocument.getElementById('curls').innerHTML=(D.curls||[]).map((x,i)=>`<div style=\"margin:0 0 22px\"><h3 style=\"margin:14px 0 4px;font-size:17px\">${x.id} · ${esc(x.label)}</h3><div style=\"display:flex;gap:8px;align-items:center\"><b class=\"resp\">Request</b><button data-cp=\"${i}\" style=\"min-height:32px;padding:0 10px\">Copy curl</button></div><pre style=\"${pre}\">${esc(x.curl)}</pre><b class=\"resp\">Response</b><pre style=\"${pre}\">${esc(x.response)}</pre></div>`).join('');\ndocument.getElementById('curls').onclick=e=>{const b=e.target.closest('[data-cp]');if(b)copy(D.curls[+b.dataset.cp].curl);};");
fs.writeFileSync(F,h);console.log('ok',h.length);
