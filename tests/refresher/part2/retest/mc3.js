const {L}=require('../ids');
(async()=>{await L.init();
 const Y='tr-d75e3125';
 const id=(await L.api('ADM','GET','/api/maker-checker',undefined,'rt-mc')).j.requests.find(x=>x.traineeId===Y&&x.status==='PENDING').id;
 for(const d of ['approve','APPROVED','approved','APPROVE']){
  const a=await L.api('ADM','PATCH','/api/maker-checker/'+id,{decision:d,reviewNotes:'QA retest'},'RT-G4-exit-approve');console.log(d,a.status,a.text.slice(0,400));if(a.status===200)break;}
 const t=(await L.api('ADM','GET','/api/trainees/'+Y,undefined,'rt-g')).j;const x=t.trainee||t;console.log('after',x.academyStatus,x.batchId,x.certification&&x.certification.status);
 const pool=(await L.api('ADM','GET','/api/trainees/pool',undefined,'rt-pool')).j;const arr=Array.isArray(pool)?pool:(pool.trainees||pool.pool||[]);console.log('in pool?',arr.some(z=>z.id===Y));
})();
