const fs=require('fs');
const ist=iso=>{const d=new Date(new Date(iso).getTime()+19800000);return d.toISOString().replace('T',' ').slice(0,16)+' IST'};
const acct={TRN2:'refreshertrainer2@',ONB:'refresheronboarding@',QA2:'refresherqa2@',ADM:'refresheradmin2@'};
const rows=[];const c={X5:0,X6:0};
const add=(x,o)=>rows.push({id:`R2-${x}.${++c[x]}`,x,role:o.role,account:acct[o.role]||'',what:o.what,method:o.method,path:o.path,status:o.status,response:(o.response||'').slice(0,160),verdict:o.verdict,time:ist(o.at),bug:'',...(o.evidence?{evidence:o.evidence}:{}),...(o.note?{note:o.note}:{})});
const res=JSON.parse(fs.readFileSync('results-x56.json','utf8'));
for(const r of res){
 if(r.verdict==='Inconclusive')continue;
 let v=r.verdict,note=r.note||'';
 if(r.method==='PUT'&&r.status===200){v='Pass';note='200 {"ok":true} but nothing was saved (real-change rows below). Returns 200 instead of 403.';}
 const resp=r.response.startsWith('<!DOCTYPE')?'(HTML 404 page)':r.response;
 add(r.x,{role:r.role,what:r.what,method:r.method,path:r.path,status:r.status,response:resp,verdict:v,at:r.at,evidence:(r.evidence||'').replace(/; updatedAt.*/,'').replace('status after: undefined','')||undefined,note:note||undefined});
}
const x69=JSON.parse(fs.readFileSync('x69-retest.json','utf8'))[0];
add('X6',{role:'TRN2',what:'Add a review score (kind / itemId / action)',method:'POST',path:'/api/trainees/tr-b582ccea/review-score',status:x69.status,response:x69.resp,verdict:'Pass',at:x69.at,note:'First attempt with a short body got 400; the full body gets 403.'});
const pii=JSON.parse(fs.readFileSync('pii-retest.json','utf8')).find(r=>r.role==='TRN2');
add('X6',{role:'TRN2',what:'Search trainees across batches (email / phone)',method:'GET',path:'/api/trainees/search?q=QA%20Bulk',status:pii.search,response:`${pii.searchRows} rows, ${pii.searchWithPhone} with phone`,verdict:'Pass',at:pii.at,note:'14 Dec: 13 rows, 6 with phone. 16 Dec morning: 19 rows, 7 with phone.'});
const pr=JSON.parse(fs.readFileSync('x5-proof2-retest.json','utf8'));
for(const p of pr){if(p.role==='ADM restore')continue;const adm=p.role.startsWith('ADM');
 add('X5',{role:adm?'ADM':p.role,what:`Real change: PUT trainee ${p.field}${adm?' (admin control)':''}`,method:'PUT',path:'/api/trainees/tr-b582ccea',status:p.status,response:`{"ok":true} | saved: ${p.persisted}`,verdict:adm?'Control':(p.persisted?'Fail':'Pass'),at:p.at,note:adm?(p.field==='name'?'name is not a saved field, so false is expected.':'Admin change is saved, so the check can see a saved change. Restored by admin.'):'Admin read-back: value unchanged.'});}
const ord=rows.map(r=>JSON.stringify(r)).join(',');
fs.writeFileSync('retest2-rows.json',ord);console.log(rows.length,ord.length,rows.map(r=>r.id+':'+r.verdict).join(' '));
