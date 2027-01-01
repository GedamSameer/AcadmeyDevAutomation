const {L,bid,TRACK,crm,members,reenter,move}=require('./ids');
const sum=r=>{const j=r.j||{};return `${r.status} ${j.code||''} ${j.error||j.message||''} ${j.trainingTag?'tag='+j.trainingTag:''} ${j.academyStatus||''} ${j.confirmable?'confirmable':''}`.trim().slice(0,330);};
(async()=>{await L.init();
 const pool=(await L.api('ADM','GET','/api/trainees/pool',undefined,'pool')).j;const P=n=>pool.find(x=>x.name===n);
 // break exit: ONB denied, TRN2 (non-owner trainer), TRN1, then admin
 const p148=P('QA Bulk Mumbai 148');
 let r=await reenter('ONB',p148.traineeId,9311,{},'W7-BREAK-ONB');console.log('W7 BREAK ONB   ',sum(r));
 r=await reenter('QA2',p148.traineeId,9311,{},'W7-BREAK-QA2');console.log('W7 BREAK QA    ',sum(r));
 r=await reenter('TRN1',p148.traineeId,9311,{},'W7-BREAK-TRN1');console.log('W7 BREAK TRN1  ',sum(r));
 const m=(await members(9311)).find(x=>x.name===p148.name);console.log('   in 9311:',m&&m.trainingTag,'prev=',m&&(m.previousBatches||[]).length,'status',m&&m.academyStatus);
 const c=await crm('ADM',p148.name);console.log('   CRM',c.is_active,c.role_name);
 // same batch again (no longer in pool)
 r=await reenter('TRN1',p148.traineeId,9311,{},'W7-BREAK-again');console.log('W7 again (not in pool)',sum(r));
 // perf exit + CRM deactivated
 const p158=P('QA Bulk Mumbai 158');
 for(const who of ['TRN1','ADM']){r=await reenter(who,p158.traineeId,9311,{},'W7-PERF-DEACT-'+who);console.log('W7 PERF+DEACT',who,sum(r));}
 // perf exit but CRM active? 'QA Refresher RThree PEight' (EXITED_PERFORMANCE, crm active)
 const p8=P('QA Refresher RThree PEight');r=await reenter('TRN1',p8.traineeId,9312,{},'W7-PERF-ACTIVE');console.log('W7 PERF (CRM active) TRN1',sum(r));
 // break exit by admin to a refresher-type batch
 const p41=P('QA Refresher P41');r=await reenter('ADM',p41.traineeId,9312,{},'W7-BREAK-ADM');console.log('W7 BREAK ADM -> 9312 (refresher type)',sum(r));
 // non-pool person via re-enter (active trainee)
 const act=(await members(9311))[0];r=await reenter('ADM',act.id,9312,{},'W7-ACTIVE');console.log('W7 active trainee',sum(r));
 // pool person into running batch (window open)
 const p8b=P('QA Bulk Pune 8');r=await reenter('TRN1',p8b.traineeId,9317,{},'W7-BREAK-RUNNING-open-window');console.log('W7 BREAK -> running batch (window open) TRN1',sum(r));
})();
