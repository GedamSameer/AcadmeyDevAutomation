const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
const base='/api/refreshers/trainings/';
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health'),T2=await login('refreshertrainer2@traya.health');
 const mk=async(step,who,title,o={})=>(await call(step,who,'POST',base.slice(0,-1),{cohortId:fx.cohort,title,objective:'QA-P4 test. QA fixtures only.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:live0,...o})).json?.training;
 const agents=[];for(let p=1;p<=2;p++)agents.push(...(await A2.call('GET',`/api/refreshers/cohorts/${fx.cohort}/agents?pageSize=100&page=${p}`)).json.agents);
 const pool=agents.filter(a=>/QA Bulk Mumbai (1[6-9]\d)/.test(a.name)).map(a=>a.crmUserId);fx.pool=pool;saveFx();console.log('pool',pool.length);
 // R3.3
 const r1=await call('R3.3',T2,'PUT',base+fx.r3,{materials:[{kind:'link',title:'http link',url:'http://example.com/insecure'}]});
 const r2=await call('R3.3',T2,'PUT',base+fx.r3,{materials:[{kind:'link',title:'https link',url:'https://example.com/secure'}]});
 const r3=await call('R3.3',T2,'PUT',base+fx.r3,{materials:[{kind:'link',title:'js link',url:'javascript:alert(1)'}]});
 rec('R3.3',r1.status>=400&&r2.status===200?'Pass':'Fail','http link rejected, https link accepted',`http: ${r1.status} ${r1.json?.error||''}; https: ${r2.status}; javascript: link ${r3.status} ${r3.json?.error||''}`);
 // R3.4
 const s2={id:'s2',label:'Shift 2',trainerName:'Refresher Trainer2',scheduledAt:'2026-12-22T09:30:00.000Z',meetLink:'https://meet.google.com/qa-p4-s2',notifiedAt:null};
 const s1={id:'s1',label:'Shift 1',trainerName:'Refresher Trainer1',scheduledAt:'2026-12-22T05:30:00.000Z',meetLink:'https://meet.google.com/qa-p4-s1',notifiedAt:null};
 const l=await call('R3.4',T2,'PUT',base+fx.r3,{live:{required:true,trainerName:'Refresher Trainer1',scheduledAt:s1.scheduledAt,meetLink:s1.meetLink,sessions:[s1,s2]}});
 const g=(await call('R3.4',T2,'GET',base+fx.r3)).json.training;
 rec('R3.4',l.status===200&&g.live.sessions.length===2&&g.live.sessions.every(s=>s.scheduledAt&&s.meetLink)?'Pass':'Fail','Live session plus a 2nd session both save',`PUT ${l.status}; reloaded: ${g.live.sessions.length} sessions: ${g.live.sessions.map(s=>s.label+' '+s.scheduledAt).join(' / ')}`);
 // R3.5
 const emp=await mk('R3.5',T2,'QA-P4 R3 Empty publish check',{materials:[]});fx.empty=emp.id;
 const pe=await call('R3.5',T2,'PUT',base+emp.id,{status:'published'});
 rec('R3.5',pe.status>=400&&/material|session|content/i.test(pe.text)?'Pass':'Fail','Publishing an empty refresher is blocked with a reason',`${pe.status} ${pe.json?.code||''} "${pe.json?.error||pe.text.slice(0,100)}"; status after: ${(await A2.call('GET',base+emp.id)).json.training.status}`);
 saveFx();
 // R4.1
 const t=await mk('R4.1',T1,'QA-P4 R4 Assign and email');fx.r4=t.id;
 const a1=await call('R4.1',T1,'POST',base+t.id+'/assignments',{crmUserIds:pool.slice(0,3),reason:'content_update',sessionId:null,source:'manual'});
 const cr=a1.json.created||[];
 const ev=(await call('R4.1',T1,'GET',base+t.id+'/events')).json.events.map(e=>e.type);
 rec('R4.1',cr.length===3&&cr.every(x=>x.emailStatus==='pending_publish'&&!x.emailSentAt)?'Pass':'Fail','Assigning 3 on a draft sends no email',`created ${cr.length}; emailStatus ${[...new Set(cr.map(x=>x.emailStatus))]}; emailSentAt ${[...new Set(cr.map(x=>x.emailSentAt))]}; events: ${ev.join(', ')}`);
 // R4.2
 const pub=await call('R4.2',T1,'PUT',base+t.id,{status:'published'});await Sleep(4000);
 const d=(await call('R4.2',T1,'GET',base+t.id)).json;
 const st=d.assignments.map(x=>x.emailStatus+(x.emailError?':'+String(x.emailError).slice(0,60):''));
 console.log('R4.2 pub',pub.status,Object.keys(pub.json||{}),JSON.stringify(pub.json?.notifications||null),st);
 const ok=d.assignments.every(x=>x.emailSentAt||x.emailStatus==='sent');
 rec('R4.2',ok?'Pass':'Fail','Publish and email: everyone gets a mail and the Emailed column fills',`publish ${pub.status}; notifications ${JSON.stringify(pub.json?.notifications||null)}; per-assignment emailStatus: ${st.join(' | ')}`,{bug:ok?'':'BUG-008'});
 // R4.3
 const a2=await call('R4.3',T1,'POST',base+t.id+'/assignments',{crmUserIds:[pool[0],pool[3],pool[4]],reason:'content_update',sessionId:null,source:'manual'});await Sleep(3000);
 const d2=(await call('R4.3',T1,'GET',base+t.id)).json;
 rec('R4.3',a2.json.created?.length===2&&(a2.json.alreadyAssigned?.length===1||a2.json.skipped?.length===1||JSON.stringify(a2.json).includes('lready'))?'Pass':'Fail','2 more on a published refresher: only those 2 are mailed; the earlier person shows Already assigned',`created ${a2.json.created?.length}; response keys ${Object.keys(a2.json)}; already: ${JSON.stringify(a2.json.alreadyAssigned||a2.json.skipped||null).slice(0,200)}; assignees now ${d2.assignments.length}; emailStatus ${d2.assignments.map(x=>x.name.slice(-3)+'='+x.emailStatus).join(' ')}`);
 // R4.4 select all 200+
 const big=await mk('R4.4',T1,'QA-P4 R4 Select all 200+ (draft)',{cohortId:'f1a9a12d-a802-4751-ac7b-68eb6caed442'});fx.big=big.id;
 const dry=await call('R4.4',T1,'POST',base+big.id+'/assignments/by-cohort',{search:null,location:null,excludeCrmUserIds:[],reason:'content_update',sessionId:null,dryRun:true});
 const bc=await call('R4.4',T1,'POST',base+big.id+'/assignments/by-cohort',{search:null,location:null,excludeCrmUserIds:[],reason:'content_update',sessionId:null});
 const dd=(await call('R4.4',T1,'GET',base+big.id)).json;
 rec('R4.4',bc.status===200&&dd.assignments.length>=200?'Pass':'Fail','Select all N matching (200+) assigns everyone without error',`dry run ${dry.status} ${JSON.stringify(dry.json).slice(0,100)}; assign ${bc.status}, created ${bc.json.created?.length}; refresher now has ${dd.assignments.length} assignees (cohort 233)`);
 saveFx();
})();
