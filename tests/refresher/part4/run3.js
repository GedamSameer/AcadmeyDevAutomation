const {login,call,rec,fx,saveFx}=require('./h');
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
const BASE='https://traya-academy.dev.hav-g.in';
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health'),T2=await login('refreshertrainer2@traya.health');
 const prev=require('./results.json');
 // ---- R2.2 / R2.5 refinements
 let c=prev['R2.2'];rec('R2.2','Fail','Preview shows only Mumbai people with a correct total; people already in training excluded',`Preview total 142 (was 148 before 16 Dec); 0 sample rows outside Mumbai. Five of the six people put into training on 16 Dec (QA Bulk Mumbai 100, 101, 104, 105, 107) are excluded, but QA Bulk Mumbai 103 is an ACTIVE trainee (batch-50d65d8f, onboarded through the /onboarding sheet) and is still counted in the preview and listed in the cohort. Same root cause as BUG-014 (sheet leaves the CRM role LIVE).`,{bug:'BUG-018'});
 const coh=(await A2.call('GET','/api/refreshers/cohorts')).json.cohorts.find(x=>x.id===fx.cohort);
 const e2=await call('R2.5',A2,'PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune'],confirmInUse:true});
 const back=await call('R2.5',A2,'PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,confirmInUse:true});
 rec('R2.5','Fail','Edit warns with how many refreshers use the cohort; after an assign the edit returns COHORT_LOCKED',`Warning works: 409 COHORT_IN_USE "used by 1 refresher(s)... confirm to save" (before and after assigning). But after 1 assignee was added, the edit with confirmInUse:true saved (${e2.status}); no COHORT_LOCKED ever returned. Cohort restored (${back.status}). Same as BUG-005.`,{bug:'BUG-005'});
 // ---- R3
 const mk=async(who,title,o={},step='R3.1')=>call(step,who,'POST','/api/refreshers/trainings',{cohortId:fx.cohort,title,objective:'QA-P4 R3 test. Draft only, do not publish.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:live0,...o});
 const d=await mk(T2,'QA-P4 R3 Draft check');fx.r3=d.json.training.id;
 const t119=await mk(T2,'QA-P4 '+'x'.repeat(113)),t120=await mk(T2,'QA-P4 '+'x'.repeat(114)),t121=await mk(T2,'QA-P4 '+'y'.repeat(115)),t130=await mk(T2,'QA-P4 '+'z'.repeat(130));
 const lens=[t119,t120,t121,t130].map(r=>r.status+(r.json?.code?' '+r.json.code:''));
 rec('R3.1',d.json.training.status==='draft'&&t121.status>=400&&t130.status>=400?'Pass':'Fail','New refresher is saved as Draft; a title over 120 characters is blocked',`create -> status "${d.json.training.status}"; title length 119: ${lens[0]}, 120: ${lens[1]}, 121: ${lens[2]}, 130: ${lens[3]}`);
 for(const r of [t119,t120,t121,t130])if(r.json?.training?.id)await A2.call('DELETE','/api/refreshers/trainings/'+r.json.training.id);
 saveFx();
 // R3.2 uploads
 const up=async(name,type,size)=>{const r=await call('R3.2',T2,'POST',`/api/refreshers/trainings/${fx.r3}/upload-url`,{fileName:name,contentType:type,sizeBytes:size});return r;};
 const MB=1048576;
 const rows=[];for(const [n,t,s] of [['qa.pdf','application/pdf',600],['qa.mp4','video/mp4',104400],['qa.mov','video/quicktime',104400],['qa.pptx','application/vnd.openxmlformats-officedocument.presentationml.presentation',640],['big-doc.pdf','application/pdf',51*MB],['huge.mp4','video/mp4',501*MB]]){const r=await up(n,t,s);rows.push(`${n} (${(s/MB).toFixed(2)} MB): ${r.status}${r.json?.error?' '+r.json.error:''}`);}
 const mp=await call('R3.2',T2,'POST',`/api/refreshers/trainings/${fx.r3}/materials/multipart`,{fileName:'qa-105mb.mp4',contentType:'video/mp4',sizeBytes:105*MB});
 rows.push(`105 MB mp4 multipart: ${mp.status}, parts ${mp.json?.parts?.length}`);
 if(mp.json?.uploadId)await call('R3.2',T2,'POST',`/api/refreshers/trainings/${fx.r3}/materials/multipart/abort`,{key:mp.json.key,uploadId:mp.json.uploadId});
 const mp2=await call('R3.2',T2,'POST',`/api/refreshers/trainings/${fx.r3}/materials/multipart`,{fileName:'qa-501mb.mp4',contentType:'video/mp4',sizeBytes:501*MB});rows.push(`501 MB mp4 multipart: ${mp2.status}${mp2.json?.error?' '+mp2.json.error:''}`);
 // real PUT with browser Origin to check CORS
 const u=await call('R3.2',T2,'POST',`/api/refreshers/trainings/${fx.r3}/upload-url`,{fileName:'qa-cors.pdf',contentType:'application/pdf',sizeBytes:600});
 let cors='n/a';try{const o=await fetch(u.json.uploadUrl,{method:'OPTIONS',headers:{Origin:BASE,'Access-Control-Request-Method':'PUT','Access-Control-Request-Headers':'content-type,x-amz-tagging'}});cors=`${o.status} allow-origin=${o.headers.get('access-control-allow-origin')} methods=${o.headers.get('access-control-allow-methods')}`;}catch(e){cors='err '+e.message}
 rows.push('S3 preflight from Academy origin: '+cors);
 fx.cors=cors;saveFx();
 console.log(rows.join('\n'));
})();
