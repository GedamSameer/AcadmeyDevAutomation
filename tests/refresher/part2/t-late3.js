const {L,bid,TRACK,crm,addExisting,members,trainee,formAdd,csvAdd,reenter}=require('./ids');
const sh=r=>r.status+' '+JSON.stringify(r.j).slice(0,330);
(async()=>{await L.init();
 // 2.1 form + CSV for trainer/onboarding
 for(const who of ['TRN1','ONB']){
  let p=L.newPerson('late-form-'+who);let r=await formAdd(who,9316,p,{},'2.1-form-'+who);console.log('2.1 form',who,sh(r));
  p=L.newPerson('late-csv-'+who);r=await csvAdd(who,9316,p,{},'2.1-csv-'+who);console.log('2.1 csv',who,sh(r));
 }
 // 2.1 re-enter for trainer / onboarding (pool person 142 = break exit)
 const t142=await trainee('QA Bulk Mumbai 142');console.log('142',JSON.stringify(t142));
 const pool=(await L.api('ADM','GET','/api/trainees/pool',undefined,'pool')).j;const p142=pool.find(x=>x.name==='QA Bulk Mumbai 142');console.log('pool142',JSON.stringify(p142));
 for(const who of ['TRN1','ONB']){const r=await reenter(who,p142.traineeId,9316,{},'2.1-reenter-'+who);console.log('2.1 reenter',who,sh(r));}
 // 2.3 QA role CSV
 const p=L.newPerson('qa-csv');let r=await csvAdd('QA2',9316,p,{},'2.3-csv-QA2');console.log('2.3 QA csv',sh(r));
 r=await formAdd('QA2',9316,L.newPerson('qa-form'),{},'2.3-form-QA2');console.log('2.3 QA form',sh(r));
})();
