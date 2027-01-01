const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM','TRN1','QA2','QA3']);
 const B='batch-698e4065';const trs=await H.members(B);
 const F=['form_month1_v2_cert','form_month2_v2_cert','form_month3_v2_cert'];
 const fail=trs[0],passers=trs.slice(1);
 // fail one: two fail results
 for(const f of F.slice(0,2)){const b=await H.certBody('QA2',f,fail,'qa-meet-'+fail.id+'-cert',0,B,false);const r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',b,'S1.10-fail-'+f);console.log('fail submit',f,r.status,r.text.slice(0,200));}
 for(const t of passers.slice(0,7))for(const f of F.slice(0,2)){const b=await H.certBody('QA2',f,t,'qa-meet-'+t.id+'-cert',0,B,true);const r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',b,'S1.10-pass-'+f);if(r.status!==200)console.log('pass submit',t.name,f,r.status,r.text.slice(0,200));}
 const tr=await L.api('ADM','GET','/api/trainees?batchId='+B+'&limit=50');
 for(const t of tr.j.trainees)console.log(t.name,t.certification&&t.certification.status,t.academyStatus,t.status);
 let r=await L.api('ADM','GET','/api/batches/'+B+'/recert-eligibility',undefined,'S1.10-recert-elig');console.log('recert-elig',r.status,r.text.slice(0,500));
})();
