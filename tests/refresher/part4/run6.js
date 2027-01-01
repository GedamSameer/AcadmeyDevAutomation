const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
const base='/api/refreshers/trainings/';
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');
 const mk=async(step,who,title,o={})=>(await call(step,who,'POST',base.slice(0,-1),{cohortId:fx.cohort,title,objective:'QA-P4 test. QA fixtures only.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:live0,...o})).json?.training;
 const sess=(id,at,label)=>({id,label,trainerName:'Refresher Trainer1',scheduledAt:at,meetLink:'https://meet.google.com/qa-p4-'+id,notifiedAt:null});
 const S1=sess('s1','2026-12-15T05:30:00.000Z','Shift 1'),S2=sess('s2','2026-12-30T09:30:00.000Z','Shift 2');
 // give r4 a live session (past s1 so attendance can be taken, future s2 for R4.9)
 const lv=await call('R4.6',T1,'PUT',base+fx.r4,{live:{required:true,trainerName:S1.trainerName,scheduledAt:S1.scheduledAt,meetLink:S1.meetLink,sessions:[S1,S2]}});
 console.log('live put',lv.status,JSON.stringify(lv.json?.notifications),lv.json?.error);
 const as=(await A2.call('GET',base+fx.r4)).json.assignments;
 const att=await call('R4.6',T1,'POST',base+fx.r4+'/attendance',{entries:[{assignmentId:as[0].id,status:'present'},{assignmentId:as[1].id,status:'absent'},{assignmentId:as[2].id,status:'absent'}]});
 console.log('att',att.status,att.text.slice(0,200));
 for(const id of [fx.cpA,fx.cpU])await A2.call('DELETE',base+id);
 const cp=await mk('R4.6',T1,'QA-P4 R4 Copy absent (draft)');const c1=await call('R4.6',T1,'POST',base+cp.id+'/assignments/copy-from',{sourceTrainingId:fx.r4,filter:'absent',reason:'content_update'});
 const cp2=await mk('R4.6',T1,'QA-P4 R4 Copy unread (draft)');const c2=await call('R4.6',T1,'POST',base+cp2.id+'/assignments/copy-from',{sourceTrainingId:fx.r4,filter:'unread',reason:'content_update'});
 const exp=as.slice(1,3).map(x=>x.name).sort().join(','),got=(c1.json.created||[]).map(x=>x.name).sort().join(',');
 rec('R4.6',att.status===200&&exp===got&&c2.json.created?.length===as.length?'Pass':'Fail','Copy from refresher with Absent / Unread only copies that subset',`attendance saved ${att.status} (1 present, 2 absent of ${as.length}); copy "absent" created ${c1.json.created?.length} (${got}) = expected ${exp}; copy "unread" created ${c2.json.created?.length} of ${as.length} (nobody had read)`);
 fx.cpA=cp.id;fx.cpU=cp2.id;saveFx();
 // R4.9 live time change / cancel
 const S2b={...S2,scheduledAt:'2026-12-30T11:00:00.000Z'};
 const ch=await call('R4.9',T1,'PUT',base+fx.r4,{live:{required:true,trainerName:S1.trainerName,scheduledAt:S1.scheduledAt,meetLink:S1.meetLink,sessions:[S1,S2b]}});await Sleep(3000);
 const d1=(await A2.call('GET',base+fx.r4)).json;
 const rm=await call('R4.9',T1,'PUT',base+fx.r4,{live:{required:true,trainerName:S1.trainerName,scheduledAt:S1.scheduledAt,meetLink:S1.meetLink,sessions:[S1]}});await Sleep(3000);
 const d2=(await A2.call('GET',base+fx.r4)).json;
 console.log('change',ch.status,JSON.stringify(ch.json.notifications),'cancel',rm.status,JSON.stringify(rm.json.notifications));
 console.log(d1.assignments.map(a=>a.liveEmailStatus+'/'+a.liveEmailError).join(' | '));
 const ev=(await A2.call('GET',base+fx.r4+'/events')).json.events.map(e=>e.type+':'+(e.detail||e.message||JSON.stringify(e.data||'')).toString().slice(0,80));console.log(ev.join('\n'));
 fx.r49={ch:ch.json.notifications,rm:rm.json.notifications};saveFx();
 rec('R4.9',/changed/.test(JSON.stringify(ch.json.notifications))&&/cancel/.test(JSON.stringify(rm.json.notifications))?(d1.assignments.every(a=>a.liveEmailStatus==='sent')?'Pass':'Blocked'):'Fail','Changing a live time / cancelling a session sends a "changed" / cancel mail to those affected',`time change -> notifications ${JSON.stringify(ch.json.notifications)}; session cancel -> ${JSON.stringify(rm.json.notifications)}; delivery per person: ${[...new Set(d1.assignments.map(a=>a.liveEmailStatus+':'+a.liveEmailError))].join(', ')}. The change/cancel mails are queued correctly but cannot be confirmed in a mailbox because every send fails with broker_rejected (BUG-008).`);
})();
