const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const base='/api/refreshers/trainings/';
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');
 const iso=ms=>new Date(Date.now()+ms).toISOString();
 const sess=(id,at,label)=>({id,label,trainerName:'Refresher Trainer1',scheduledAt:at,meetLink:'https://meet.google.com/qa-p4-'+id,notifiedAt:null});
 const S1=sess('s1',iso(150000),'Shift 1'),S2=sess('s2','2026-12-30T09:30:00.000Z','Shift 2');fx.S1=S1.scheduledAt;saveFx();
 const lv=await call('R4.9',T1,'PUT',base+fx.r4,{live:{required:true,trainerName:S1.trainerName,scheduledAt:S1.scheduledAt,meetLink:S1.meetLink,sessions:[S1,S2]}});console.log('live put',lv.status,JSON.stringify(lv.json.notifications||lv.json.error));await Sleep(3000);
 const S2b={...S2,scheduledAt:'2026-12-30T11:00:00.000Z'};
 const ch=await call('R4.9',T1,'PUT',base+fx.r4,{live:{required:true,trainerName:S1.trainerName,scheduledAt:S1.scheduledAt,meetLink:S1.meetLink,sessions:[S1,S2b]}});await Sleep(2500);
 const rm=await call('R4.9',T1,'PUT',base+fx.r4,{live:{required:true,trainerName:S1.trainerName,scheduledAt:S1.scheduledAt,meetLink:S1.meetLink,sessions:[S1]}});await Sleep(2500);
 const d1=(await A2.call('GET',base+fx.r4)).json;
 console.log('change',ch.status,JSON.stringify(ch.json.notifications||ch.json.error),'| cancel',rm.status,JSON.stringify(rm.json.notifications||rm.json.error));
 console.log([...new Set(d1.assignments.map(a=>a.liveEmailStatus+':'+a.liveEmailError))]);
 const ev=(await A2.call('GET',base+fx.r4+'/events')).json.events.map(e=>e.type+' '+JSON.stringify(e).slice(150,330));console.log(ev.slice(0,6).join('\n'));
 const nt=JSON.stringify([ch.json.notifications,rm.json.notifications]);
 rec('R4.9',ch.status===200&&rm.status===200&&/changed|cancel/i.test(nt)?'Blocked':'Fail','A live time change / session cancel queues a "changed" / cancel mail for the affected people',`time change PUT ${ch.status} -> ${JSON.stringify(ch.json.notifications||ch.json.error)}; cancel PUT ${rm.status} -> ${JSON.stringify(rm.json.notifications||rm.json.error)}; per-person live mail status: ${[...new Set(d1.assignments.map(a=>a.liveEmailStatus+':'+(a.liveEmailError||'')))].join(', ')}. Mails cannot be seen in a mailbox: dev sends fail with broker_rejected (BUG-008).`);
})();
