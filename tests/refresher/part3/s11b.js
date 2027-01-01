const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,420);const {B}=require('./s11.json');
(async()=>{await L.init(['ADM','TRN1','QA2']);
 await H.unlock(B,2);let b=await H.batch(B);console.log('unlocked',Object.keys(b.unlockedSessions).join(','));
 const trs=await H.members(B);const q3=await H.crmId('ADM','refresherqa2@traya.health');const qa={id:q3.id,name:'Refresher QA2',email:q3.email};
 const a=H.assign(B,'certificate',qa,trs,'2026-12-18',0,['06:00 PM','06:30 PM','07:00 PM','07:30 PM']);
 console.log('assign',J(await H.applyAssign(B,[await a],trs)));
 const f='form_month1_v2_cert';const t=trs[0];
 const body=await H.certBody('QA2',f,t,'qa-meet-'+t.id+'-cert',0,B,true);
 let r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',body,'S11.5-cert-day-locked');console.log('S11.5 submit while cert day locked',r.status,J(r.j));
 const t2=(await H.members(B)).find(x=>x.id===t.id);console.log('  certification after',J(t2.certification));
 // unlock all
 await H.unlock(B);b=await H.batch(B);console.log('unlocked all',Object.keys(b.unlockedSessions).length);
 // S11.4: passed:true but fail answers
 const bad=await H.certBody('QA2',f,t,'qa-meet-'+t.id+'-cert',0,B,false);bad.passed=true;bad.score=bad.totalPossible;
 r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',bad,'S11.4-passed-ticked-fail-answers');console.log('S11.4 submit',r.status,J(r.j&&(r.j.outcome||r.j.error)),'saved passed=',r.j&&r.j.submission&&r.j.submission.passed,'score',r.j&&r.j.submission&&r.j.submission.score);
})();
