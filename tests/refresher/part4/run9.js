const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const base='/api/refreshers/trainings/';
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');
 const mk=async(step,who,title,o={})=>(await call(step,who,'POST',base.slice(0,-1),{cohortId:fx.cohort,title,objective:'QA-P4 test. QA fixtures only.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:live0,...o})).json?.training;
 console.log('session start',fx.S1,'now',new Date().toISOString());
 // R4.6 redo
 const as=(await A2.call('GET',base+fx.r4)).json.assignments;
 const att=await call('R4.6',T1,'POST',base+fx.r4+'/attendance',{entries:[{assignmentId:as[0].id,status:'present'},{assignmentId:as[1].id,status:'absent'},{assignmentId:as[2].id,status:'absent'}]});
 console.log('att',att.status,att.text.slice(0,150));
 for(const id of [fx.cpA,fx.cpU])await A2.call('DELETE',base+id);
 const cp=await mk('R4.6',T1,'QA-P4 R4 Copy absent (draft)');const c1=await call('R4.6',T1,'POST',base+cp.id+'/assignments/copy-from',{sourceTrainingId:fx.r4,filter:'absent',reason:'content_update'});
 const cp2=await mk('R4.6',T1,'QA-P4 R4 Copy unread (draft)');const c2=await call('R4.6',T1,'POST',base+cp2.id+'/assignments/copy-from',{sourceTrainingId:fx.r4,filter:'unread',reason:'content_update'});
 const exp=as.slice(1,3).map(x=>x.name).sort().join(','),got=(c1.json.created||[]).map(x=>x.name).sort().join(',');
 rec('R4.6',att.status===200&&exp===got&&c2.json.created?.length===as.length?'Pass':'Fail','Copy from refresher with Absent / Unread only copies that subset',`attendance saved ${att.status} (1 present, 2 absent of ${as.length}); copy "absent" created ${c1.json.created?.length} (${got}) = expected ${exp}; copy "unread" created ${c2.json.created?.length} of ${as.length} (nobody had read)`);
 fx.cpA=cp.id;fx.cpU=cp2.id;
 // R4.10 reminders
 const rem1=await call('R4.10',T1,'POST',base+fx.r4+'/reminders',{});const rem2=await call('R4.10',T1,'POST',base+fx.r4+'/reminders',{});
 const rm3=await call('R4.10',T1,'POST',base+'63c37ebd-f501-43b1-b02f-71211c0d57f4/reminders',{});
 const ev=(await A2.call('GET',base+fx.r4+'/events')).json.events.filter(e=>/remind/i.test(e.type)).map(e=>e.type+' '+e.summary);
 console.log(JSON.stringify([rem1.json,rem2.json,rm3.json]),ev);
 const r1=rem1.json,r2=rem2.json;
 const second=(r2.queued||0)+(r2.failed||0)===0;
 rec('R4.10',second&&rm3.json.skipped?.some(s=>s.reason==='inactive')?'Blocked':'Fail','Remind unread twice: 2nd time within 12 hours sends nothing; exited / inactive people are "Skipped (inactive)"',`1st reminder ${JSON.stringify(r1)}; 2nd straight after ${JSON.stringify(r2)} (${second?'nothing sent':'tried to send again'}); inactive check on "QA-RF2 C7 inactive-skip check" -> ${JSON.stringify(rm3.json)}. Activity log says: ${ev.join(' / ')}. Cannot confirm a delivered mail: sends fail with broker_rejected (BUG-008); when all fail the Activity still reads "Reminded N" (BUG-010).`);
 saveFx();
})();
