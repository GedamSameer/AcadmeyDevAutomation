const {L,bid,TRACK,crm,addExisting,members}=require('./ids');
const sum=r=>{const j=r.j||{};return `${r.status} ${j.code||''} ${j.error||j.message||''} ${j.trainingTag?'tag='+j.trainingTag:''} ${j.alreadyInBatch?'ALREADY':''} ${j.transferred?'TRANSFERRED':''} ${j.confirmable?'confirmable':''} ${j.inLiveBatch?'inLiveBatch':''} ${j.progressReset?'progressReset':''}`.trim().slice(0,330);};
(async()=>{await L.init();
 // LIVE via onboarding user
 let u=await crm('ADM','QA Bulk Mumbai 105');let r=await addExisting('ONB',9311,u,{},'W4-LIVE-ONB');console.log('LIVE  ONB       ',sum(r));
 // LIVE again same batch => already in batch
 r=await addExisting('TRN1',9311,u,{},'W4-SAME');console.log('SAME batch TRN1 ',sum(r));
 // running-batch person
 const run=(await members(9317));const rp=run[2];const ru=await crm('ADM',rp.name);
 for(const who of ['TRN1','ONB']){r=await addExisting(who,9311,ru,{},'W4-RUN-'+who);console.log('RUN',who,'      ',sum(r));
   r=await addExisting(who,9311,ru,{confirmMove:true},'W4-RUN-confirm-'+who);console.log('RUN',who,'+confirm',sum(r));}
 r=await addExisting('ADM',9311,ru,{},'W4-RUN-ADM');console.log('RUN ADM         ',sum(r));
 r=await addExisting('ADM',9311,ru,{confirmMove:true},'W4-RUN-ADM-confirm');console.log('RUN ADM +confirm',sum(r));
 const mv=(await members(9311)).find(x=>x.name===rp.name);console.log('   after move:',mv&&mv.trainingTag,mv&&mv.refresherCount,'prev=',mv&&(mv.previousBatches||[]).map(b=>b.batchName+'/'+b.status).join(','));
 // not started other batch
 const o=(await members(9312))[0];const ou=await crm('ADM',o.name);
 r=await addExisting('TRN1',9311,ou,{},'W4-OTHERNS');console.log('OTHER(not started) TRN1',sum(r));
 // pool
 for(const [tag,name] of [['POOL-BREAK','QA Bulk Mumbai 148'],['POOL-PERF-DEACT','QA Bulk Mumbai 158']]){const c=await crm('ADM',name);
   for(const who of ['TRN1','ADM']){r=await addExisting(who,9311,c,{},'W4-'+tag+'-'+who);console.log(tag,who,sum(r));}}
 // staff / deactivated other
 const bh=(await L.api('ADM','GET','/api/crm-users?search=test.ssot.deactivated',undefined,'lookup')).j.users[0];
 r=await addExisting('ADM',9311,bh,{},'W4-DEACT-OTHER');console.log('DEACT-OTHER (bhaumik)',sum(r));
 const qt=(await L.api('ADM','GET','/api/crm-users?search=qa.test.deactivated',undefined,'lookup')).j.users[0];
 r=await addExisting('ADM',9312,qt,{},'W4-DEACT-OTHER-QT');console.log('DEACT-OTHER (QA Test)',sum(r));
})();
