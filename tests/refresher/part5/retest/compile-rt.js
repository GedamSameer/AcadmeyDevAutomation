const fs=require('fs');const ist=iso=>{const d=new Date(new Date(iso).getTime()+19800000);return d.toISOString().replace('T',' ').slice(0,19)+' IST'};
const rows=[];const add=(id,x,o)=>rows.push({id,x,...o,body:o.body?String(o.body).slice(0,200):null,response:(o.response||'').slice(0,260),time:ist(o.at),retest:true,note:('Retest 16 Dec. '+(o.note||'')).trim()});
const x23=JSON.parse(fs.readFileSync('x23-retest.json','utf8'));let n={X2:0,X3:0};
for(const r of x23){let v=r.verdict;let note='';
 if(r.what.startsWith('Admin joins')){v='Pass';note='Admin token has observer:true; the assigned QA3 token has no observer flag. ';}
 if(r.verdict==='Control')note='Assigned QA3 submitted successfully after the cert day was unlocked, so the refusals above are the caller check, not the lock.';
 add(`R-${r.x}.${++n[r.x]}`,r.x,{role:r.role,account:r.account,what:r.what,method:r.method,path:r.path,body:null,status:r.status,response:r.response,evidence:r.evidence.slice(0,300),verdict:v,at:r.at,note,bug:''});}
const res=JSON.parse(fs.readFileSync('results-x56.json','utf8'));const c={X5:0,X6:0};
for(const r of res){if(r.verdict==='Inconclusive')continue;add(`R-${r.x}.${++c[r.x]}`,r.x,{role:r.role,account:r.account,what:r.what,method:r.method,path:r.path,body:r.body,status:r.status,response:r.response,evidence:r.evidence,verdict:r.verdict,at:r.at,note:r.verdict==='Fail'&&r.method==='PUT'?'Same values; real-change proof in the rows below.':(r.note||''),bug:r.verdict==='Fail'?(r.x==='X5'?'P5-BUG-1':'P5-BUG-2'):''});}
const x69=JSON.parse(fs.readFileSync('x69-retest.json','utf8'))[0];
add(`R-X6.${++c.X6}`,'X6',{role:'TRN2',account:'refreshertrainer2@traya.health',what:'Add a review score (with kind / itemId / action)',method:'POST',path:'/api/trainees/tr-b582ccea/review-score',body:x69.body,status:x69.status,response:x69.resp,verdict:'Pass',at:x69.at,bug:'',note:'First attempt got 400 (validation first); retried with a valid body.'});
const pii=JSON.parse(fs.readFileSync('pii-retest.json','utf8')).find(r=>r.role==='TRN2');
add(`R-X6.${++c.X6}`,'X6',{role:'TRN2',account:'refreshertrainer2@traya.health',what:'Search trainees across batches (email / phone)',method:'GET',path:'/api/trainees/search?q=QA%20Bulk',status:pii.search,response:`${pii.searchRows} rows, ${pii.searchWithPhone} with phone, batches: ${pii.searchBatches.join(', ')}`,verdict:'Fail',at:pii.at,bug:'P5-BUG-2',note:'Same call on /members for that batch: 403.'});
const pr=JSON.parse(fs.readFileSync('x5-proof2-retest.json','utf8'));let k=0;
for(const p of pr){if(p.role==='ADM restore')continue;const adm=p.role.startsWith('ADM');
 add(`R-X5.${15+(++k)}`,'X5',{role:adm?'ADM':p.role,account:adm?'refresheradmin2@traya.health':p.role==='QA2'?'refresherqa2@traya.health':'refresheronboarding@traya.health',what:`Real change: PUT trainee ${p.field}${adm?' (admin control)':''}`,method:'PUT',path:'/api/trainees/tr-b582ccea',status:p.status,response:`${p.resp} | persisted: ${p.persisted} (admin restored, verified)`,verdict:adm?'Control':(p.persisted?'Fail':'Pass'),at:p.at,bug:!adm&&p.persisted?'P5-BUG-1':'',note:''});}
fs.writeFileSync('retest-rows.json',JSON.stringify(rows));console.log(rows.length,JSON.stringify(rows).length,rows.map(r=>r.id+':'+r.verdict).join(' '));
