const I=require('../part2/ids');const {L,bid,crm,members,rowFromTrainee,sheet}=I;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,420);
Object.assign(bid,{9407:'batch-3b07d5c3',9413:'batch-c477dd8e'});const key=r=>r[1].slice(-10);
const sum=r=>{const j=r.j||{};const rep=(j.report||[])[0]||{};return `${r.status} ${j.code||''} ${j.error||''} ${j.summary?JSON.stringify(j.summary):''} acct=${rep.account} onb=${rep.onboarded} ${rep.reason||''} ${rep.warning||''}`.trim().slice(0,420);};
(async()=>{await L.init();
 // S12.2 LIVE agent via sheet
 const c=await crm('ADM','QA Bulk Mumbai 124');const row=[c.first_name,c.phone_number.replace('+91',''),'trainee','','HINDI','QAP3-12-124','','Male','6','VT124','15-09-1995'];
 const v=await sheet('ADM',9413,[row],{},'S12.2-validate',true);console.log('S12.2 validate',J(v.j.issues));
 let r=await sheet('ADM',9413,[row],{},'S12.2-onboard');console.log('S12.2 onboard',sum(r));
 const c2=await crm('ADM','QA Bulk Mumbai 124');console.log('  CRM active',c2.is_active,'role',c2.role_name,'| in 9413:',(await members(9413)).filter(m=>m.name===c.first_name).map(m=>m.trainingTag));
 // S12.4 different case + spacing, same phone
 const c3=await crm('ADM','QA Bulk Mumbai 125');const row4=['  qa  BULK   mumbai 125 ',c3.phone_number.replace('+91',''),'trainee','','HINDI','QAP3-12-125','','Male','6','VT125','15-09-1995'];
 const v4=await sheet('ADM',9413,[row4],{},'S12.4-validate',true);console.log('S12.4 validate',J(v4.j.issues));
 r=await sheet('ADM',9413,[row4],{},'S12.4-onboard');console.log('S12.4 onboard',sum(r));console.log('  members matching 125:',(await members(9413)).filter(m=>/125/.test(m.name)).map(m=>m.name+'|'+m.trainingTag).join(';'),'| CRM name',(await crm('ADM','QA Bulk Mumbai 125')).first_name);
 // S12.5 same batch, change name+phone only
 const m=(await members(9407)).find(x=>x.name.includes('Rohan268'));const t0=(await L.api('ADM','GET','/api/trainees/'+m.id)).j.trainee;
 const base=rowFromTrainee(m);const row5=[...base];row5[0]=m.name+' Edited';
 let v5=await sheet('ADM',9407,[row5],{},'S12.5-validate',true);console.log('S12.5 validate',J(v5.j.issues));
 r=await sheet('ADM',9407,[row5],{rowDecisions:{[key(row5)]:'update'}},'S12.5-update');console.log('S12.5 update',sum(r));
 const t1=(await L.api('ADM','GET','/api/trainees/'+m.id)).j.trainee;console.log('  before/after name:',t0.name,'->',t1.name,'| done',(t0.completedSessionIds||[]).length,'->',(t1.completedSessionIds||[]).length,'| cert',t0.certification&&t0.certification.status,'->',t1.certification&&t1.certification.status,'| attempts',(t0.attempts||[]).length,'->',(t1.attempts||[]).length,'| batch same',t0.batchId===t1.batchId);
})();
