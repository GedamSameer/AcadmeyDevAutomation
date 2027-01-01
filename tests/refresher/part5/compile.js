// Builds part5-data.json for the artifact from results.json + proof runs.
const fs=require('fs');const R=JSON.parse(fs.readFileSync('results.json','utf8'));
const ist=iso=>iso?new Date(Date.parse(iso)+198e5).toISOString().replace('T',' ').slice(0,19)+' IST':'';
const rows=[];let n={};
const add=(r)=>{n[r.x]=(n[r.x]||0)+1;rows.push({id:`${r.x}.${n[r.x]}`,...r,time:ist(r.at)});};
for(const r of R){
  if(r.what==='Data check after X6/X7')continue;
  let v=r.verdict,bug='',note=r.note||'';
  if(r.x==='X1'&&/onboarded-users/.test(r.path)&&r.status===200){v='Needs decision';note='Server rule: "Only onboarding specialists and admins can offboard users." Plan says onboarding must be refused. Not tried on a real user.';}
  if(r.x==='X1'&&r.path==='/api/users'&&r.method==='GET'){v=r.status===200?'Info':'Pass';note=r.status===200?'Trainer can list all users (email + roles). Not in the plan step; recorded for review.':'';}
  if(r.x==='X1'&&/active-role/.test(r.path)){note='401 "Not signed in." for a role the account does not hold; session stays valid. '+(r.evidence||'');}
  if((r.x==='X2'||r.x==='X3')&&r.status===404){v=r.role==='ONB'?v:'Blocked';note='"Meeting not found": no cert call on dev can be loaded, even by admin. See live-call attempts below.';}
  if(r.x==='X5'&&r.method==='PUT'&&r.status===200){v='Fail';bug='P5-BUG-1';note='{"ok":true}. Same values here; real-change proof in X5 rows below (spokenTest, completedSessionIds, viewedResourceIds persisted, restored by admin).';}
  if(r.x==='X6'&&/\/api\/trainees\/tr-/.test(r.path)&&r.method==='GET'){v='Fail';bug='P5-BUG-2';note='200 with email + roster.phone_number, while /members for the same batch is 403.';}
  if(r.x==='X6'&&/review-score/.test(r.path)&&r.status===400){continue;}
  add({...r,verdict:v,bug,note});
}
// extra rows from proofs
const J=f=>JSON.parse(fs.readFileSync(f,'utf8'));
add({x:'X6',role:'TRN2',account:'refreshertrainer2@traya.health',what:'Add a review score (with kind / itemId / action)',method:'POST',path:'/api/trainees/tr-b582ccea/review-score',status:403,response:'{"error":"Forbidden: you can only review scores for trainees in your own batch."}',verdict:'Pass',at:'2026-12-14T05:22:57Z'});
for(const p of J('pii.json').filter(p=>p.role==='TRN2'))add({x:'X6',role:'TRN2',account:'refreshertrainer2@traya.health',what:'Search trainees across batches (email / phone)',method:'GET',path:'/api/trainees/search?q=QA%20Bulk',status:p.search,response:`${p.searchRows} rows, ${p.searchWithPhone} with phone, batches: ${p.searchBatches.join(', ')}`,verdict:'Fail',bug:'P5-BUG-2',at:p.at});
for(const p of J('x5-proof2.json').filter(p=>p.field)){add({x:'X5',role:p.role.replace(' (control)',''),account:{QA2:'refresherqa2@traya.health',ONB:'refresheronboarding@traya.health'}[p.role]||'refresheradmin2@traya.health',what:`Real change: PUT trainee ${p.field}${p.role.includes('control')?' (admin control)':''}`,method:'PUT',path:'/api/trainees/tr-b582ccea',status:p.status,response:p.resp+` | persisted: ${p.persisted} (admin restored, verified)`,verdict:p.role.includes('control')?'Control':(p.persisted?'Fail':'Pass'),bug:p.role.includes('control')?'':(p.persisted?'P5-BUG-1':''),at:p.at});}
for(const f of ['x23-live.json','x23-live2.json'])for(const p of J(f).filter(p=>p.role)){add({x:p.x,role:p.role,account:p.account,what:`Live call (${f==='x23-live.json'?'trainer1 host, batch 9209':'admin host, QA-EVIL-CC A 9185'}): join token, then submit result`,method:'POST',path:'/api/cms/forms/form_pc_male_07_calibration/submissions',status:p.submit,response:`token: ${p.token} | submit: ${p.resp} | submissions ${p.before}→${p.after}`,verdict:p.submit===403?'Pass':'Blocked',note:p.submit===403?'':'Business rule answered before the caller check; no result saved.',at:p.at});}
for(const p of J('x7-proof.json').filter(p=>p.status&&p.step.startsWith('QA2')))add({x:'X7',role:'QA2',account:'refresherqa2@traya.health',what:'Real change: '+p.step.replace('QA2 ',''),method:'PATCH',path:'/api/batches/batch-fc05e163',status:p.status,response:p.resp,verdict:'Pass',at:p.at});
add({x:'X7',role:'QA2',account:'refresherqa2@traya.health',what:'Same-value PATCH (startDate / dailyUnlock unchanged)',method:'PATCH',path:'/api/batches/batch-fc05e163',status:200,response:'{"ok":true,"batch":{…}} and updatedAt moved 2026-12-07 06:58 → 2026-12-14 05:22 UTC; nothing else changed',verdict:'Fail',bug:'P5-BUG-3',at:'2026-12-14T05:22:51Z'});
const order=['X1','X2','X3','X4','X5','X6','X7','X8','X9','X10'];rows.sort((a,b)=>order.indexOf(a.x)-order.indexOf(b.x));
const c={};for(const r of order){const k=rows.filter(x=>x.x===r);c[r]={};for(const x of k)c[r][x.verdict]=(c[r][x.verdict]||0)+1;}
fs.writeFileSync('part5-data.json',JSON.stringify({rows,counts:c},null,1));console.log(rows.length,JSON.stringify(c));
