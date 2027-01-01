const L=require('./lib3');const {H}=L;const show=(l,r)=>console.log(l,r.status,JSON.stringify(r.j!==null?r.j:r.text).slice(0,500));
(async()=>{await L.init(['ADM','TRN1','TRN2']);
 const B13='batch-c477dd8e';const x2=(await H.members(B13)).find(x=>x.name.includes('Isha647'));console.log('X2',x2.id,x2.name,'done',(x2.completedSessionIds||[]).length);
 let r=await L.api('TRN1','POST','/api/maker-checker',{type:'TRAINEE_EXIT',traineeId:x2.id,payload:{exitType:'PERFORMANCE',exitReason:'QA P3 S10 performance test',deactivate:true}},'S10.4-raise-perf');show('S10.4 raise',r);
 const id=r.j.request.id;
 r=await L.api('ADM','PATCH','/api/maker-checker/'+id,{decision:'approve'},'S10.4-approve');console.log('S10.4 approve',r.status);
 const t=(await L.api('ADM','GET','/api/trainees/'+x2.id)).j.trainee;console.log('  academyStatus',t.academyStatus,'done',(t.completedSessionIds||[]).length,'viewed',(t.viewedResourceIds||[]).length,'exitSummary',JSON.stringify(t.exitSummary||t.exitReport||null).slice(0,300),'aiReport',Object.keys(t).filter(k=>/report|summary|ai/i.test(k)));
 const c=(await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(x2.email),undefined,'S10.4-crm')).j.users[0];console.log('  CRM is_active',c&&c.is_active);
 const pool=(await L.api('ADM','GET','/api/trainees/pool')).j;const p=pool.find(x=>x.traineeId===x2.id);console.log('  pool entry',JSON.stringify(p).slice(0,500));
 require('fs').writeFileSync('s10-x2.json',JSON.stringify({id:x2.id,email:x2.email,crm:c&&c.id}));
 // S10.5 re-enter while deactivated
 const B9407='batch-3b07d5c3';
 r=await L.api('ADM','POST',`/api/trainees/${x2.id}/reenter`,{batchId:B9407},'S10.5-reenter-deactivated');show('S10.5 reenter while deactivated',r);
})();
