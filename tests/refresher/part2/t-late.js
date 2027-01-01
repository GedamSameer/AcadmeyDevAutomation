const {L,bid,TRACK,crm,addExisting,members}=require('./ids');
(async()=>{await L.init();
 for(const n of [9315,9316]){const r=await L.api('TRN1','POST',`/api/batches/${bid[n]}/start`,undefined,'start-'+n);console.log('start',n,r.status,JSON.stringify(r.j).slice(0,200));}
 // 2.1 trainer / onboarding: Add existing, window 0 => closed
 const u=await crm('TRN1','QA Bulk Mumbai 101');
 for(const who of ['TRN1','ONB']){const r=await addExisting(who,9316,u,{},'2.1-addExisting-'+who);console.log('2.1 addExisting',who,r.status,JSON.stringify(r.j).slice(0,300));}
 // with lateJoinOverride by trainer/onboarding -> must still be refused
 for(const who of ['TRN1','ONB']){const r=await addExisting(who,9316,u,{lateJoinOverride:true},'2.1-addExisting-override-'+who);console.log('2.1 override attempt',who,r.status,JSON.stringify(r.j).slice(0,300));}
 // 2.2 admin
 const r=await addExisting('ADM',9316,u,{},'2.2-addExisting-ADM-noconfirm');console.log('2.2 adm no override',r.status,JSON.stringify(r.j).slice(0,300));
})();
