const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,420);const {B}=require('./s11.json');
(async()=>{await L.init(['ADM','TRN1','QA2']);
 const q=await H.crmId('ADM','refresherqa2@traya.health');const qa={id:q.id,name:'Refresher QA2',email:q.email};const f='form_month1_v2_cert';
 // S11.5 fresh batch with cert day locked
 const B5='batch-f1a0cc60';await H.unlock(B5,2);const bb=await H.batch(B5);console.log('9415 unlocked',Object.keys(bb.unlockedSessions).join(','));
 const trs=await H.members(B5);const a=await H.assign(B5,'certificate',qa,trs,'2026-12-19',0,['10:00 AM']);const cur=await H.batch(B5);
 let r=await L.api('TRN1','PATCH','/api/batches/'+B5,{qaAssignments:{...(cur.qaAssignments||{}),certificate:a}},'S11.5-assign');console.log('assign',r.status);
 r=await L.api('TRN1','POST','/api/buddy-up/sync-slots',{tenantId:'traya',batchId:B5,slots:a.slots},'S11.5-sync');console.log('sync',r.status);
 const t=trs[0];const body=await H.certBody('QA2',f,t,'qa-meet-'+t.id+'-cert',0,B5,true);
 r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',body,'S11.5-cert-day-locked');console.log('S11.5 submit, cert day locked',r.status,J(r.j));
 console.log('  cert after',J((await H.members(B5)).find(m=>m.id===t.id).certification));
 // S11.4 in 9414 with Mumbai 122
 const m=(await H.members(B)).find(x=>x.name.includes('Mumbai 122'));
 const a2=await H.assign(B,'certificate',qa,[m],'2026-12-18',1,['06:00 PM','06:30 PM']);const c2=await H.batch(B);
 const own=(c2.qaAssignments&&c2.qaAssignments.certificate)||{slots:[]};a2.slots=[...own.slots.filter(s=>s.traineeId!==m.id),...a2.slots];
 r=await L.api('TRN1','PATCH','/api/batches/'+B,{qaAssignments:{...(c2.qaAssignments||{}),certificate:a2}},'S11.4-assign');console.log('assign 122',r.status,J(r.j&&r.j.error));
 const bad=await H.certBody('QA2',f,m,'qa-meet-'+m.id+'-cert',1,B,false);bad.passed=true;bad.score=bad.totalPossible;
 r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',bad,'S11.4-passed-ticked-fail-answers');console.log('S11.4 submit',r.status,J(r.j&&(r.j.error||r.j.outcome)));
 console.log('  saved passed=',r.j&&r.j.submission&&r.j.submission.passed,'score',r.j&&r.j.submission&&r.j.submission.score,'/',r.j&&r.j.submission&&r.j.submission.totalPossible);
 console.log('  trainee cert',J((await H.members(B)).find(x=>x.id===m.id).certification));
})();
