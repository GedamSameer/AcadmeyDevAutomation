// Part 3 (S1-S14 batch combinations): API client + fixtures. Every call logged to log.json (evidence).
const fs=require('fs'),path=require('path');
const {login,B}=require('../part5/lib.js');
const LOG=path.join(__dirname,'log.json');
let log=fs.existsSync(LOG)?JSON.parse(fs.readFileSync(LOG,'utf8')):[];
const flush=()=>fs.writeFileSync(LOG,JSON.stringify(log));
const WHO={ADM:'refresheradmin2',ADM1:'refresheradmin1',TRN1:'refreshertrainer1',TRN2:'refreshertrainer2',ONB:'refresheronboarding',QA1:'refresherqa1',QA2:'refresherqa2',QA3:'refresherqa3',QA4:'refresherqa4'};
const S={};
async function init(which){for(const [k,v] of Object.entries(WHO)){if(which&&!which.includes(k))continue;try{S[k]=await login(v+'@traya.health');}catch(e){console.log('login fail',k,String(e).slice(0,120));}}return S;}
async function api(who,method,p,body,tag){
  const r=await S[who].call(method,p,body);
  let full=r.json;if(full===null){try{full=JSON.parse(r.text)}catch{}}
  log.push({tag:tag||null,who,method,path:p,req:body,status:r.status,res:full??r.text.slice(0,500),at:r.at});flush();
  return {status:r.status,j:full,text:r.text};}
const rnd=n=>Array.from({length:n},()=>Math.floor(Math.random()*10)).join('');
const L=['Aarav','Diya','Kabir','Meera','Rohan','Sana','Vikram','Isha','Neel','Tara','Yash','Zoya'];
let seq=Date.now()%100000;
function newPerson(tag){seq++;return {name:`QA P3 ${tag} ${L[seq%L.length]}${seq%1000}`,phone:'9'+rnd(9),emp:`QAP3${String(seq).padStart(5,'0')}`,gender:seq%2?'Male':'Female',score:String(5+seq%4),tin:rnd(6),dob:'15-09-199'+(seq%9)};}
const rowOf=p=>[p.name,p.phone,'trainee','','HINDI',p.emp,'',p.gender,p.score,p.tin,p.dob];
const TRACK='cms-mxfniss1-t5n6m';
const header=(batchNo,trackId,type,o={})=>({reportingManager:'refreshertrainer1@traya.health',teamLeader:'refreshertrainer1@traya.health',teamLeaderName:'Refresher Trainer1',role:'chat',group:'Online / Probeg',trackId:trackId||TRACK,house:'Outsource',location:'Bangalore',partnerCode:'TR',cityCode:'BA',batchNo:String(batchNo),partnerName:'Traya',doj:'2026-12-17',trainingStart:'2026-12-17',batchType:type||'induction',...o});
const CASES=path.join(__dirname,'cases.json');
function rec(c){const a=fs.existsSync(CASES)?JSON.parse(fs.readFileSync(CASES,'utf8')):[];const i=a.findIndex(x=>x.id===c.id);if(i>=0)a[i]=c;else a.push(c);fs.writeFileSync(CASES,JSON.stringify(a,null,1));console.log(`[${c.verdict}] ${c.id} ${c.title||''}`);}
module.exports={init,S,api,log:()=>log,flush,newPerson,rowOf,header,B,WHO,TRACK,rec};
// ---- shared helpers (Part 3) ----
const H={};
H.crmId=async(who,email)=>{const q=await api(who,'GET','/api/crm/qa-evaluators?roles=00000000-0000-0000-0000-000000000019&status=active',undefined,'qa-eval');const list=q.j.users||[];const hit=(Array.isArray(list)?list:[]).find(x=>x.email===email);if(hit)return hit;const r=await api(who,'GET','/api/crm-users?search='+encodeURIComponent(email),undefined,'lookup');const u=(r.j.users||[]).find(x=>x.email===email)||r.j.users[0];return u;};
H.members=async(batchId,who='ADM')=>(await api(who,'GET','/api/trainees?batchId='+batchId+'&limit=200',undefined,'members')).j.trainees||[];
H.batch=async(id,who='ADM')=>(await api(who,'GET','/api/batches/'+id,undefined,'batch')).j.batch;
H.batchList=async()=>(await api('ADM','GET','/api/batches',undefined,'list')).j;
H.byNo=async(no)=>(await H.batchList()).find(x=>new RegExp(' '+no+'$').test(x.name));
H.unlock=async(batchId,n)=>{const b=await H.batch(batchId);if(!b.startedAt){await api('TRN1','POST',`/api/batches/${batchId}/start`,{},'unl-start');}
  const t=(await api('ADM','GET','/api/tenant')).j.config.tracks.find(x=>x.id===(b.trackId));const ss=[...t.sessions].sort((a,c)=>a.order-c.order);
  const fresh=await H.batch(batchId);const u={...(fresh.unlockedSessions||{})};for(const s of ss.slice(0,n||ss.length))if(!u[s.id])u[s.id]={by:'refresheradmin2@traya.health',at:new Date().toISOString()};
  return api('ADM','PATCH','/api/batches/'+batchId,{unlockedSessions:u},'unlock-'+(n||'all'));};
H.assign=async(batchId,mt,qa,trs,date,startIdx=0,times)=>{const b=await H.batch(batchId);
  const T=times||['10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','01:00 PM','01:30 PM','02:00 PM','02:30 PM'];
  const end=t=>{const [hm,ap]=t.split(' ');let [h,m]=hm.split(':').map(Number);if(ap==='PM'&&h<12)h+=12;if(ap==='AM'&&h===12)h=0;m+=25;h+=Math.floor(m/60);m%=60;const a=h>=12?'PM':'AM';const hh=((h+11)%12)+1;return `${String(hh).padStart(2,'0')}:${String(m).padStart(2,'0')} ${a}`;};
  const asg={batchId,buddyUpDate:date,requiredQaCount:1,assignedQaIds:[qa.id],moduleType:mt,targetDate:date,callsPerQa:Math.max(4,trs.length),assignedQas:[{id:qa.id,name:qa.name,email:qa.email}],
   slots:trs.map((t,i)=>({id:`slot-${batchId}-${mt}-${i+1}`,batchId,batchName:b.name,qaId:qa.id,qaName:qa.name,qaEmail:qa.email,traineeId:t.id,traineeName:t.name,traineeEmail:t.email,slotIndex:startIdx+i,startTime:T[startIdx+i],endTime:end(T[startIdx+i]),durationMinutes:25,cooldownMinutes:5,scheduledDate:date,meetingId:'qa-meet-'+t.id+(mt==='certificate'?'-cert':''),status:'scheduled',moduleType:mt})),
   slotDurationMinutes:25,breakDurationMinutes:5,firstSlotStartTime:T[startIdx],assignedAt:new Date().toISOString()};
  return asg;};
H.applyAssign=async(batchId,asgs,trs)=>{const cur=await H.batch(batchId);const qas={...(cur.qaAssignments||{})};for(const a of asgs)qas[a.moduleType]=a;
  const r=await api('TRN1','PATCH','/api/batches/'+batchId,{traineeIds:trs.map(t=>t.id),qaAssignments:qas},'qa-patch');const out=[r.status];
  for(const a of asgs){const s=await api('TRN1','POST','/api/buddy-up/sync-slots',{tenantId:'traya',batchId,slots:a.slots},'qa-sync-'+a.moduleType);out.push(a.moduleType+':'+s.status+':'+(s.text||'').slice(0,120));}return out;};
H.certBody=async(who,formId,tr,mid,idx,batchId,pass=true)=>{const f=(await api(who,'GET','/api/cms/forms/'+formId,undefined,'form')).j.form;const a={};let pts=0,tot=0;
  for(const s of f.sections)for(const q of s.questions){if(q.status&&q.status!=='active')continue;
   if(q.type==='single_choice'){const v=pass?'Pass':(q.critical?'Fail':'Pass');a[q.id]=v;tot+=q.points||0;if(v==='Pass')pts+=q.points||0;}
   else if(q.type==='paragraph'||q.type==='text')a[q.id]='QA P3 fixture';else if(q.options)a[q.id]=q.type==='multi_choice'||q.type==='checkbox'?[q.options[0]]:q.options[0];}
  a._slotIndex=idx;return {formId,meetingId:mid,traineeId:tr.id,traineeName:tr.name,batchId,slotIndex:idx,answers:a,score:pass?tot:0,totalPossible:tot,passed:pass};};
module.exports.H=H;
// Make a trainee "certified" (certifiedAt set) by satisfying the app gates: all content viewed, test passed, then PUT certifiedAt.
H.makeCertified=async(traineeId,tag='grad')=>{const g=await api('ADM','GET','/api/trainees/'+traineeId,undefined,tag+'-get');const t=g.j.trainee;
  const cfg=(await api('ADM','GET','/api/tenant')).j.config;const tr=cfg.tracks.find(x=>x.id===t.trackId);
  const tids=[...new Set(tr.sessions.flatMap(s=>s.testIds||[]))];const attempts={...(t.attempts||{})};for(const id of tids)attempts[id]={testId:id,correct:9,total:10,score:90,responses:[],takenAt:new Date().toISOString()};
  const rids=tr.sessions.flatMap(s=>(s.resources||[]).map(r=>r.id));
  const body={...t,completedSessionIds:tr.sessions.map(s=>s.id),viewedResourceIds:rids,attempts};
  let r=await api('ADM','PUT','/api/trainees/'+traineeId,body,tag+'-progress');if(r.status!==200)return {step:'progress',status:r.status,text:r.text.slice(0,300)};
  const g2=(await api('ADM','GET','/api/trainees/'+traineeId,undefined,tag+'-get2')).j.trainee;
  r=await api('ADM','PUT','/api/trainees/'+traineeId,{...g2,certifiedAt:new Date().toISOString(),certifiedVersion:tr.contentVersion||1},tag+'-issue');
  return {step:'issue',status:r.status,text:r.text.slice(0,300)};};
H.crmByName=async(who,name)=>{const r=await api(who,'GET','/api/crm-users?search='+encodeURIComponent(name),undefined,'lookup');return (r.j.users||[]).find(x=>x.first_name===name)||(r.j.users||[])[0];};
H.addExisting=async(who,batchId,u,extra={},tag,track=TRACK)=>api(who,'POST','/api/onboard-existing',{crmUserId:u.id,name:u.first_name,email:u.email,batchId,trackId:track,details:{kind:'refresher',phone_number:(u.phone_number||'').replace('+91','')},resetProgress:false,...extra},tag);
H.sum=r=>{const j=r.j||{};return `${r.status} ${j.code||''} ${j.error||''} ${j.message||''} tag=${j.trainingTag||''} ${j.transferred?'transferred':''} ${j.alreadyInBatch?'ALREADY':''} ${j.progressReset?'progressReset':''} ${j.confirmable?'confirmable':''} email=${JSON.stringify(j.emailQueued)}`.trim().slice(0,420);};
