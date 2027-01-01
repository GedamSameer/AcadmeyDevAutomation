// Retest of blocked/failed PART 4 cases: R1.4 R2.2 R2.5 R3.2 R4.2 R4.9 R4.10 R4.11 R5.3 R5.5
const fs=require('fs');
const {login,Session}=require('./lib');
const B='https://traya-academy.dev.hav-g.in';
const fx=require('./fx.json');
const OUT=__dirname+'/retest-results.json';const R={};
const rec=(id,verdict,actual)=>{R[id]={verdict,actual};fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log(verdict.padEnd(8),id,'-',actual.slice(0,600));};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base='/api/refreshers/trainings/';
const flags0={canDoFemalePresc:null,consultDoctor:null,interventionDoctor:null};
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
const link=(u='https://example.com/qa-rt')=>[{kind:'link',title:'QA RT link',url:u}];
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health'),T2=await login('refreshertrainer2@traya.health');
 const Q2=await login('refresherqa2@traya.health');
 const mk=async(who,title,o={})=>(await who.call('POST',base.slice(0,-1),{cohortId:fx.cohort,title,objective:'QA-P4 retest. QA fixtures only.',materials:link(),live:live0,...o})).json?.training;
 const pool=fx.pool;
 const nstat=a=>a.map(x=>x.emailStatus+(x.emailError?':'+x.emailError:'')).join(' | ');

 // ---------- R1.4 Mool admin
 try{
  const out=[];
  for(const pw of ['password']){
   const r=await fetch(B+'/api/v2/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'mooladmin@traya.health',password:pw})});
   const j=await r.json().catch(()=>({}));out.push(`login ${r.status} ${JSON.stringify(j).slice(0,200)}`);
  }
  rec('R1.4','Blocked',out.join(' ; '));
 }catch(e){rec('R1.4','Blocked','err '+e.message)}

 // ---------- R2.2 cohort preview excludes active trainees
 try{
  const pv=await A2.call('POST','/api/refreshers/cohorts/preview',{roleIds:['00000000-0000-0000-0000-000000000045'],levels:[2],houses:['Internal'],locations:['Mumbai'],flags:flags0,includeCrmUserIds:[],excludeCrmUserIds:[],includeIdentifiers:[],excludeIdentifiers:[]});
  const ag=[];for(let p=1;p<=4;p++){const r=await A2.call('GET',`/api/refreshers/cohorts/${fx.cohort}/agents?pageSize=100&page=${p}`);ag.push(...(r.json.agents||[]));}
  const tr=(await A2.call('GET','/api/trainees?limit=2000&page=1')).json.trainees||[];
  const active=new Map(tr.filter(t=>t.status==='ACTIVE').map(t=>[(t.email||'').toLowerCase(),t]));
  const hit=ag.filter(a=>active.has((a.email||'').toLowerCase())).map(a=>a.name);
  const m103=ag.find(a=>a.name==='QA Bulk Mumbai 103');
  rec('R2.2',hit.length===0?'Pass':'Fail',`preview total ${pv.json.total}; cohort agents listed ${ag.length}; ACTIVE trainees still in the list: ${hit.length} (${hit.slice(0,8).join(', ')}); QA Bulk Mumbai 103 in list: ${!!m103}; trainees fetched ${tr.length}`);
 }catch(e){rec('R2.2','Error',e.message)}

 // ---------- R2.5 cohort lock
 try{
  const lock=await mk(T2,'QA-P4 RT cohort lock check');
  const coh=(await A2.call('GET','/api/refreshers/cohorts')).json.cohorts.find(c=>c.id===fx.cohort);
  const ag1=(await A2.call('GET',`/api/refreshers/cohorts/${fx.cohort}/agents?pageSize=5`)).json.agents;
  const e0=await A2.call('PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune']});
  await T2.call('POST',base+lock.id+'/assignments',{crmUserIds:[ag1[0].crmUserId],reason:'content_update',sessionId:null,source:'manual'});
  const e1=await A2.call('PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune']});
  const e2=await A2.call('PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune'],confirmInUse:true});
  const restore=await A2.call('PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,confirmInUse:true});
  rec('R2.5',e2.json?.code==='COHORT_LOCKED'||e1.json?.code==='COHORT_LOCKED'?'Pass':'Fail',`before assign ${e0.status} ${e0.json?.code||''}; after 1 assignee, no confirm ${e1.status} ${e1.json?.code||''} ${(e1.json?.error||'').slice(0,100)}; with confirmInUse ${e2.status} ${e2.json?.code||''}; restore ${restore.status}`);
 }catch(e){rec('R2.5','Error',e.message)}

 // ---------- R3.2 uploads / CORS
 let corsOk=false;
 try{
  const t=await mk(T2,'QA-P4 RT upload check');fx.rtUp=t.id;
  const rows=[];
  for(const [n,ct] of [['qa.pdf','application/pdf'],['qa.mp4','video/mp4'],['qa.mov','video/quicktime'],['qa.pptx','application/vnd.openxmlformats-officedocument.presentationml.presentation']]){
   const u=await T2.call('POST',base+t.id+'/upload-url',{fileName:n,contentType:ct,sizeBytes:600});
   if(u.status!==200){rows.push(`${n}: upload-url ${u.status} ${u.text.slice(0,100)}`);continue;}
   const o=await fetch(u.json.uploadUrl,{method:'OPTIONS',headers:{Origin:B,'Access-Control-Request-Method':'PUT','Access-Control-Request-Headers':'content-type,x-amz-tagging'}});
   rows.push(`${n}: preflight ${o.status} allow-origin=${o.headers.get('access-control-allow-origin')}`);
   if(o.status===200)corsOk=true;
  }
  const mp=await T2.call('POST',base+t.id+'/materials/multipart',{fileName:'qa-105mb.mp4',contentType:'video/mp4',sizeBytes:105*1048576});
  rows.push(`105MB multipart ${mp.status} parts=${mp.json?.parts?.length??mp.json?.partCount??'?'}`);
  if(mp.json?.uploadId)await T2.call('POST',base+t.id+'/materials/multipart/abort',{key:mp.json.key,uploadId:mp.json.uploadId});
  const big=await T2.call('POST',base+t.id+'/upload-url',{fileName:'big.pdf',contentType:'application/pdf',sizeBytes:51*1048576});rows.push(`51MB pdf ${big.status}`);
  const vid=await T2.call('POST',base+t.id+'/upload-url',{fileName:'big.mp4',contentType:'video/mp4',sizeBytes:501*1048576});rows.push(`501MB mp4 ${vid.status}`);
  rec('R3.2',corsOk?'NeedsBrowser':'Fail',rows.join(' ; '));
 }catch(e){rec('R3.2','Error',e.message)}

 // ---------- R4.2 publish + email
 let emailsWork=false;
 try{
  const t=await mk(T1,'QA-P4 RT Assign and email');fx.rt42=t.id;
  await T1.call('POST',base+t.id+'/assignments',{crmUserIds:pool.slice(0,3),reason:'content_update',sessionId:null,source:'manual'});
  const pub=await T1.call('PUT',base+t.id,{status:'published'});await sleep(6000);
  const d=(await T1.call('GET',base+t.id)).json;
  emailsWork=d.assignments.every(x=>x.emailStatus==='sent'||x.emailSentAt);
  rec('R4.2',emailsWork?'Pass':'Fail',`publish ${pub.status}; notifications ${JSON.stringify(pub.json.notifications)}; per-assignment: ${nstat(d.assignments)}; emailSentAt: ${d.assignments.map(x=>x.emailSentAt).join(',')}`);
 }catch(e){rec('R4.2','Error',e.message)}

 // ---------- R4.9 live change / cancel
 try{
  const sess=(id,at,l)=>({id,label:l,trainerName:'Refresher Trainer1',scheduledAt:at,meetLink:'https://meet.google.com/qa-rt-'+id,notifiedAt:null});
  const S1=sess('s1','2026-12-29T05:30:00.000Z','Shift 1'),S2=sess('s2','2026-12-30T09:30:00.000Z','Shift 2');
  const lv=ss=>({live:{required:true,trainerName:S1.trainerName,scheduledAt:S1.scheduledAt,meetLink:S1.meetLink,sessions:ss}});
  const t=await mk(T1,'QA-P4 RT Live change check',lv([S1,S2]));
  await T1.call('PUT',base+t.id,{status:'published'});await sleep(1500);
  await T1.call('POST',base+t.id+'/assignments',{crmUserIds:[pool[8]],reason:'content_update',sessionId:'s1',source:'manual'});
  await T1.call('POST',base+t.id+'/assignments',{crmUserIds:[pool[9],pool[10]],reason:'content_update',sessionId:'s2',source:'manual'});await sleep(2000);
  const ch=await T1.call('PUT',base+t.id,lv([S1,{...S2,scheduledAt:'2026-12-30T11:00:00.000Z'}]));await sleep(4000);
  const d1=(await A2.call('GET',base+t.id)).json;
  const rm=await T1.call('PUT',base+t.id,lv([S1]));await sleep(4000);
  const d2=(await A2.call('GET',base+t.id)).json;
  const show=d=>d.assignments.map(x=>x.name.slice(-3)+'['+x.sessionId+']='+x.liveEmailStatus+(x.liveEmailError?':'+x.liveEmailError:'')).join(' ');
  rec('R4.9',(ch.json.notifications?.failed||0)===0&&(rm.json.notifications?.failed||0)===0?'NeedsMailbox':'Blocked',`change ${ch.status} ${JSON.stringify(ch.json.notifications)}; after change: ${show(d1)}; cancel s2 ${rm.status} ${JSON.stringify(rm.json.notifications)} ${rm.json.error||''} ${rm.json.code||''}; after cancel: ${show(d2)}`);
 }catch(e){rec('R4.9','Error',e.message)}

 // ---------- R4.10 remind unread twice
 try{
  const t=(await T1.call('GET',base+fx.rt42)).json.training?fx.rt42:fx.r4;
  const r1=await T1.call('POST',base+t+'/reminders',{});const r2=await T1.call('POST',base+t+'/reminders',{});
  const inact=await T1.call('POST',base+'63c37ebd-f501-43b1-b02f-71211c0d57f4/reminders',{});
  const ev=(await A2.call('GET',base+t+'/events')).json.events.filter(e=>/remind/i.test(e.type)).map(e=>e.summary);
  rec('R4.10',(r2.json.queued||0)+(r2.json.failed||0)===0&&inact.json.skipped?.some(s=>s.reason==='inactive')?'Pass':((r1.json.failed||0)>0?'Blocked':'Fail'),`1st ${JSON.stringify(r1.json)}; 2nd ${JSON.stringify(r2.json)}; inactive-check ${inact.status} ${JSON.stringify(inact.json).slice(0,260)}; activity: ${ev.join(' / ')}`);
 }catch(e){rec('R4.10','Error',e.message)}

 // ---------- R4.11 email link / IST (needs delivered mail)
 rec('R4.11',emailsWork?'NeedsMailbox':'Blocked',emailsWork?'Sends now succeed but the mailbox cannot be read from here.':'Mail still fails (see R4.2), so link and time zone in mail text cannot be checked.');

 // ---------- R5.5 re-ack Yes/No
 try{
  const t=await mk(T1,'QA-P4 RT Reack check',{cohortId:fx.cohortCoach});
  await T1.call('PUT',base+t.id,{status:'published'});
  await T1.call('POST',base+t.id+'/assignments',{crmUserIds:fx.coachIds,reason:'content_update',sessionId:null,source:'manual'});await sleep(3000);
  const mine=async()=>(await Q2.call('GET','/api/refreshers/mine')).json.refreshers.find(x=>x.training.id===t.id);
  const ack=await Q2.call('POST',`/api/refreshers/mine/${t.id}/acknowledge`);
  const cur=async()=>(await T1.call('GET',base+t.id)).json;
  let d=await cur();const mats=d.training.materials.map(m=>({kind:m.kind,title:m.title,url:m.url,id:m.id}));
  const probe=await T1.call('PUT',base+t.id,{materials:mats.map((m,i)=>i===0?{...m,url:'https://example.com/qa-rt-v2'}:m)});
  const no=await T1.call('PUT',base+t.id,{materials:mats.map((m,i)=>i===0?{...m,url:'https://example.com/qa-rt-v2'}:m),requireReack:false});const m1=await mine();
  d=await cur();const mats2=d.training.materials.map(m=>({kind:m.kind,title:m.title,url:m.url,id:m.id}));
  const yes=await T1.call('PUT',base+t.id,{materials:mats2.map((m,i)=>i===0?{...m,url:'https://example.com/qa-rt-v3'}:m),requireReack:true});await sleep(4000);
  const m2=await mine();d=await cur();
  const okNo=no.status===200&&!!m1?.acknowledgedAt&&!m1.contentUpdatedSinceAck,okYes=yes.status===200&&m2?.contentUpdatedSinceAck===true;
  const nt=yes.json.notifications||{};
  rec('R5.5',okNo&&okYes?((nt.failed||0)>0?'Blocked':'NeedsMailbox'):'Fail',`ack ${ack.status}; prompt ${probe.status} ${probe.json?.code||''}; No ${no.status} stillRead=${!!m1?.acknowledgedAt} updatedSinceAck=${m1?.contentUpdatedSinceAck}; Yes ${yes.status} notifications ${JSON.stringify(nt)} updatedSinceAck=${m2?.contentUpdatedSinceAck} counts ${JSON.stringify(d.counts)}; email statuses: ${nstat(d.assignments)}`);
 }catch(e){rec('R5.5','Error',e.message)}

 // ---------- R5.3 needs uploaded files
 rec('R5.3',corsOk?'NeedsBrowser':'Blocked',corsOk?'S3 preflight now allowed; real browser upload + playback must be checked.':'Uploads still blocked by S3 CORS (R3.2), so no file material exists to play/open/download.');
})();
