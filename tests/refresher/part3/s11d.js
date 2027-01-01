const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,420);const {B}=require('./s11.json');
(async()=>{await L.init(['ADM','TRN1','QA2']);
 const tr=(await L.api('ADM','GET','/api/tenant')).j.config.tracks.find(x=>x.id==='imp-offline');const cert=tr.sessions.find(s=>/5kd64/.test(s.id));console.log('cert session',cert.id,cert.name);
 let b=await H.batch(B);const u={...b.unlockedSessions};delete u[cert.id];
 let r=await L.api('ADM','PATCH','/api/batches/'+B,{unlockedSessions:u},'S11.5-relock');console.log('relock',r.status);
 const t=(await H.members(B)).find(m=>m.name.includes('Rohan880'));const f='form_month1_v2_cert';
 const body=await H.certBody('QA2',f,t,'qa-meet-'+t.id+'-cert',0,B,true);
 r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',body,'S11.5-cert-day-locked');console.log('S11.5 submit while cert day locked',r.status,J(r.j));
 console.log('  cert after',J((await H.members(B)).find(m=>m.id===t.id).certification));
 await H.unlock(B);
 // S11.4
 const bad=await H.certBody('QA2',f,t,'qa-meet-'+t.id+'-cert',0,B,false);bad.passed=true;bad.score=bad.totalPossible;
 r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',bad,'S11.4-passed-ticked-fail-answers');console.log('S11.4 submit',r.status,J(r.j&&(r.j.error||r.j.outcome)));
 console.log('  saved passed=',r.j&&r.j.submission&&r.j.submission.passed,'score',r.j&&r.j.submission&&r.j.submission.score,'/',r.j&&r.j.submission&&r.j.submission.totalPossible);
 const c=(await H.members(B)).find(m=>m.id===t.id).certification;console.log('  trainee cert',J(c));
})();
