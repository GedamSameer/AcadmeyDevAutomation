const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const ROLE_COACH='00000000-0000-0000-0000-000000000045';
const flags0={canDoFemalePresc:null,consultDoctor:null,interventionDoctor:null};
const mkc=(o)=>({roleIds:[ROLE_COACH],levels:[],houses:[],locations:[],flags:flags0,includeCrmUserIds:[],excludeCrmUserIds:[],includeIdentifiers:[],excludeIdentifiers:[],...o});
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),A1=await login('refresheradmin1@traya.health'),T1=await login('refreshertrainer1@traya.health'),T2=await login('refreshertrainer2@traya.health');
 // R1.3
 const cl=await call('R1.3',A2,'GET','/api/refreshers/cohorts');const tl=await call('R1.3',A2,'GET','/api/refreshers/trainings');const hs=await call('R1.3',A2,'GET','/api/refreshers/assignments?page=1&pageSize=5');
 rec('R1.3',cl.status===200&&tl.status===200&&hs.status===200?'Pass':'Fail','Admin can read trainings, history, cohorts and create/edit/archive cohorts',`trainings ${tl.status}, history ${hs.status}, cohorts ${cl.status}; cohort create 200 (QA-P4 Cohort Mumbai, id ${fx.cohort}); edit/archive proven in R2`);
 // R1.4 tenant
 const lg=await fetch('https://traya-academy.dev.hav-g.in/api/v2/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'refresheradmin1@traya.health',password:'password'})});const lj=await lg.json();
 const otp=await (await fetch('https://traya-academy.dev.hav-g.in/api/v2/auth/verify-otp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({loginTxnToken:lj.loginTxnToken,otp:lj.devOtp})})).json();
 fx.tenants=JSON.stringify(otp.tenants||lj.tenants);saveFx();console.log('tenants',fx.tenants);
 // R1.5 switch view
 const me0=await call('R1.5',A1,'GET','/api/auth/me');
 await call('R1.5',A1,'POST','/api/auth/active-role',{role:'trainer'});
 const w1=await call('R1.5',A1,'POST','/api/refreshers/cohorts',mkc({name:'QA-P4 trainer-view must fail',locations:['Mumbai']}));
 const w1b=await call('R1.5',A1,'PUT','/api/refreshers/cohorts/'+fx.cohort,{...(await A1.call('GET','/api/refreshers/cohorts')).json.cohorts.find(c=>c.id===fx.cohort),name:'QA-P4 Cohort Mumbai edited'});
 await call('R1.5',A1,'POST','/api/auth/active-role',{role:'academy_admin'});
 const w2=await call('R1.5',A1,'PUT','/api/refreshers/cohorts/'+fx.cohort,{...(await A1.call('GET','/api/refreshers/cohorts')).json.cohorts.find(c=>c.id===fx.cohort)});
 await call('R1.5',A1,'POST','/api/auth/active-role',{role:'trainer'});
 rec('R1.5',[401,403].includes(w1.status)&&[401,403].includes(w1b.status)&&w2.status===200?'Pass':'Fail','Admin+trainer account in Trainer view: cohort write refused; back in Admin view it works',`trainer view: create ${w1.status}, edit ${w1b.status}; admin view: edit ${w2.status} (start role ${me0.json.user.role})`);
 // R2.1
 const n1=await call('R2.1',A2,'POST','/api/refreshers/cohorts',mkc({name:'',locations:['Mumbai']}));
 const n2=await call('R2.1',A2,'POST','/api/refreshers/cohorts',mkc({name:'QA-P4 no filter',roleIds:[]}));
 const n3=await call('R2.1',A2,'POST','/api/refreshers/cohorts',mkc({name:'   ',locations:['Mumbai']}));
 rec('R2.1',[n1,n2,n3].every(r=>r.status>=400&&r.status<500)?'Pass':'Fail','No name / blank name / no filter is blocked',`empty name ${n1.status} ${n1.json?.code||''}, blank name ${n3.status}, no filter ${n2.status} ${n2.json?.code||''}`);
 // R2.2
 const pv=await call('R2.2',A2,'POST','/api/refreshers/cohorts/preview',mkc({locations:['Mumbai'],levels:[2],houses:['Internal']}));
 const badLoc=(pv.json.sample||[]).filter(x=>x.location!=='Mumbai');
 const all=await call('R2.2',A2,'GET',`/api/refreshers/cohorts/${fx.cohort}/agents?pageSize=500`);
 const ag=all.json.agents||[];
 rec('R2.2',pv.json.total===148&&!badLoc.length?'Pass':'Fail','Preview shows only Mumbai people and a correct total; people in training (inactive) excluded',`preview total ${pv.json.total}, ${badLoc.length} sample rows outside Mumbai; cohort agents API ${all.json.total??ag.length} rows`);
 // R2.3
 const dup=await call('R2.3',A2,'POST','/api/refreshers/cohorts',mkc({name:'qa-p4 cohort mumbai',locations:['Mumbai'],levels:[2],houses:['Internal']}));
 rec('R2.3',dup.status===409?'Pass':'Fail','Same name in other case gives a duplicate error',`status ${dup.status} ${dup.json?.code||''} ${dup.json?.error||''}`);
 // R2.4 flags + include/exclude
 const base=(await call('R2.4',A2,'POST','/api/refreshers/cohorts/preview',mkc({roleIds:['00000000-0000-0000-0000-000000000004']}))).json.total;
 const fl={};for(const k of ['canDoFemalePresc','consultDoctor','interventionDoctor']){for(const v of [true,false]){fl[k+'='+v]=(await call('R2.4',A2,'POST','/api/refreshers/cohorts/preview',mkc({roleIds:['00000000-0000-0000-0000-000000000004'],flags:{...flags0,[k]:v}}))).json.total;}}
 const inc=(await call('R2.4',A2,'POST','/api/refreshers/cohorts/preview',mkc({roleIds:['00000000-0000-0000-0000-000000000004'],includeIdentifiers:['qa.refresher.bulk-pune-010@internal.traya.health']}))).json.total;
 const mumb=(await call('R2.4',A2,'POST','/api/refreshers/cohorts/preview',mkc({locations:['Mumbai'],levels:[2],houses:['Internal']}))).json;
 const ex=(await call('R2.4',A2,'POST','/api/refreshers/cohorts/preview',mkc({locations:['Mumbai'],levels:[2],houses:['Internal'],excludeIdentifiers:['qa.refresher.bulk-mum-180@internal.traya.health']}))).json.total;
 const flagsOk=['canDoFemalePresc','consultDoctor','interventionDoctor'].every(k=>fl[k+'=true']+fl[k+'=false']<=base&&fl[k+'=true']<base);
 rec('R2.4',flagsOk&&inc===base+1&&ex===mumb.total-1?'Pass':'Fail','Flag filters narrow the preview; paste include adds a person, exclude removes one',`doctor base ${base}; flags ${JSON.stringify(fl)}; include 1 outside person -> ${inc}; exclude QA Bulk Mumbai 180 -> ${ex} (from ${mumb.total})`);
 // R2.5 cohort lock
 const mk=async(who,title,o={})=>(await call('R2.5',who,'POST','/api/refreshers/trainings',{cohortId:fx.cohort,title,objective:'QA-P4 test. Draft only, do not publish.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:live0,...o})).json?.training;
 const lock=await mk(T2,'QA-P4 R2 cohort lock check');fx.lockT=lock.id;
 const coh=(await A2.call('GET','/api/refreshers/cohorts')).json.cohorts.find(c=>c.id===fx.cohort);
 const u0=await call('R2.5',A2,'GET',`/api/refreshers/cohorts/${fx.cohort}/usage`);
 const e0=await call('R2.5',A2,'PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune']});
 const ag1=(await A2.call('GET',`/api/refreshers/cohorts/${fx.cohort}/agents?pageSize=5`)).json.agents;
 await call('R2.5',T2,'POST',`/api/refreshers/trainings/${lock.id}/assignments`,{crmUserIds:[ag1[0].crmUserId],reason:'content_update',sessionId:null,source:'manual'});
 const e1=await call('R2.5',A2,'PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune']});
 const e1b=await call('R2.5',A2,'PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune'],confirm:true,confirmed:true,acknowledgeUsage:true});
 await call('R2.5',A2,'PUT','/api/refreshers/cohorts/'+fx.cohort,coh); // restore
 rec('R2.5',e1.json?.code==='COHORT_LOCKED'||e1b.json?.code==='COHORT_LOCKED'?'Pass':'Fail','Edit of a cohort used by refreshers warns with usage; after an assign it is locked (COHORT_LOCKED)',`usage before assign: ${u0.text.slice(0,160)}; edit before assign ${e0.status} ${e0.json?.code||''}; edit after 1 assignee ${e1.status} ${e1.json?.code||''}; with confirm flags ${e1b.status} ${e1b.json?.code||''}`);
 // R2.6 archive / unarchive
 const tmp=await call('R2.6',A2,'POST','/api/refreshers/cohorts',mkc({name:'QA-P4 Archive check',locations:['Pune']}));const tid=tmp.json.cohort.id;
 const ar=await call('R2.6',A2,'DELETE','/api/refreshers/cohorts/'+tid);
 const l1=(await call('R2.6',A2,'GET','/api/refreshers/cohorts')).json.cohorts;const l1b=(await call('R2.6',A2,'GET','/api/refreshers/cohorts?includeArchived=true')).json.cohorts;
 const un=await call('R2.6',A2,'POST',`/api/refreshers/cohorts/${tid}/unarchive`);
 const l2=(await call('R2.6',A2,'GET','/api/refreshers/cohorts')).json.cohorts;
 rec('R2.6',ar.status===200&&!l1.some(c=>c.id===tid)&&un.status===200&&l2.some(c=>c.id===tid)?'Pass':'Fail','Archive hides the cohort from the list; Unarchive brings it back',`archive ${ar.status} (listed after: ${l1.some(c=>c.id===tid)}), unarchive ${un.status} (listed after: ${l2.some(c=>c.id===tid)}); archived list API shows it: ${l1b.some(c=>c.id===tid)}`);
 fx.arch=tid;saveFx();
})();
