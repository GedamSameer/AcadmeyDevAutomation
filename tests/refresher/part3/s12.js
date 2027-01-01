const I=require('../part2/ids');const {L,bid,crm,members,rowFromTrainee,sheet}=I;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,520);
Object.assign(bid,{9407:'batch-3b07d5c3',9413:'batch-c477dd8e',9409:'batch-c027f8c0'});
const key=r=>r[1].slice(-10);
const sum=r=>{const j=r.j||{};const rep=(j.report||[])[0]||{};return `${r.status} ${j.code||''} ${j.error||''} ${j.summary?JSON.stringify(j.summary):''} acct=${rep.account} onb=${rep.onboarded} ${rep.reason||''} ${rep.warning||''}`.trim().slice(0,420);};
(async()=>{await L.init();
 const m7=await members(9407);const meera=m7.find(x=>x.name.includes('Meera267')),rohan=m7.find(x=>x.name.includes('Rohan268'));
 // S12.1 certified trainee, new batch no
 let row=rowFromTrainee(meera);console.log('row',J(row));
 let v=await sheet('ADM',9413,[row],{},'S12.1-validate',true);console.log('S12.1 validate',v.status,J(v.j.issues),J(v.j.rows||v.j.existing||v.j.decisions));
 let r=await sheet('ADM',9413,[row],{},'S12.1-nodecision');console.log('S12.1 no decision',sum(r));
 let t=(await L.api('ADM','GET','/api/trainees/'+meera.id)).j.trainee;console.log('  Meera after: batch',t.batchId,'done',(t.completedSessionIds||[]).length,'cert',t.certification&&t.certification.status);
 r=await sheet('ADM',9413,[row],{rowDecisions:{[key(row)]:'update'}},'S12.1-update');console.log('S12.1 decision=update',sum(r));
 t=(await L.api('ADM','GET','/api/trainees/'+meera.id)).j.trainee;console.log('  Meera after update: batch',t.batchId,'done',(t.completedSessionIds||[]).length,'cert',t.certification&&t.certification.status);
 // S12.3 running batch trainee: ONB vs ADM (Rohan in running 9407 -> target 9413 running)
 const rrow=rowFromTrainee(rohan);
 for(const who of ['ONB','TRN1']){r=await sheet(who,9413,[rrow],{rowDecisions:{[key(rrow)]:'move'}},'S12.3-move-'+who);console.log('S12.3 move',who,sum(r),J((r.j.report||[])[0]));}
 r=await sheet('ONB',9413,[rrow],{rowDecisions:{[key(rrow)]:'skip'}},'S12.3-skip-ONB');console.log('S12.3 skip ONB',sum(r));
 v=await sheet('ONB',9413,[rrow],{},'S12.3-validate-ONB',true);console.log('S12.3 validate ONB',J(v.j.issues),J(v.j.rows));
 v=await sheet('ADM',9413,[rrow],{},'S12.3-validate-ADM',true);console.log('S12.3 validate ADM',J(v.j.issues),J(v.j.rows));
})();
