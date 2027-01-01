const {L,bid,TRACK,crm,members,csvAdd}=require('./ids');
const sum=r=>{const j=r.j||{};return `${r.status} ${j.code||''} ${j.error||''} ${j.message||''} ${j.status||''} ${j.jobId||''} ${j.totalCandidates||''}`.trim().slice(0,300);};
const cand=(o)=>({name:o.name,email:o.email,phone:o.phone||'',employeeId:o.emp||'',role:'Trainee',trainingRole:'trainee',gender:'Male',dob:'15-09-1995',versantScore:'6',versantTin:'123456',language:'HINDI'});
const post=async(who,batchNo,c,extra,tag)=>L.api(who,'POST',`/api/batches/${bid[batchNo]}/onboard-csv`,{candidates:[cand(c)],partnerCode:'TR',cityCode:'BA',...extra},tag);
const job=async(r)=>{if(!r.j||!r.j.jobId)return '';for(let i=0;i<12;i++){await new Promise(s=>setTimeout(s,2500));const j=await L.api('ADM','GET','/api/onboarding/jobs/'+r.j.jobId,undefined,'job');const x=j.j&&(j.j.job||j.j);if(x&&!/initiated|in_progress/.test(x.status)){return JSON.stringify({status:x.status,summary:x.summary,report:(x.report||[]).map(a=>a.account+'/'+a.onboarded+':'+(a.reason||a.warning||'')).slice(0,3)}).slice(0,420);}}return 'job pending';};
(async()=>{await L.init();
 const tests=[];
 // NEW
 let p=L.newPerson('W2-new');p.email=p.emp.toLowerCase()+'trba@partner.traya.health';
 let r=await post('TRN1',9311,p,{},'W2-NEW');console.log('W2 NEW      ',sum(r));console.log('    job:',await job(r));
 const m=(await members(9311)).find(x=>x.name===p.name);console.log('    trainee:',m&&m.trainingTag);
 const u=(await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(p.name),undefined,'lookup')).j.users[0];console.log('    CRM active',u&&u.is_active,u&&u.role_name);
 // LIVE (email = CRM email)
 const live=await crm('ADM','QA Bulk Mumbai 104');
 r=await post('TRN1',9311,{name:live.first_name,email:live.email,phone:live.phone_number.replace('+91','')},{},'W2-LIVE');console.log('W2 LIVE     ',sum(r));console.log('    job:',await job(r));
 const ml=(await members(9311)).find(x=>x.name===live.first_name);console.log('    trainee:',ml&&ml.trainingTag);const lu=await crm('ADM',live.first_name);console.log('    CRM',lu.is_active,lu.role_name);
 // already trainee in running batch 9317
 const run=(await members(9317))[1];
 r=await post('TRN1',9311,{name:run.name,email:run.email,phone:run.roster.phone_number,emp:run.roster.employee_id},{},'W2-RUN');console.log('W2 RUN      ',sum(r));console.log('    job:',await job(r));
 // already in not-started other batch (9312 member)
 const o=(await members(9312))[0];
 r=await post('TRN1',9311,{name:o.name,email:o.email,phone:o.roster.phone_number,emp:o.roster.employee_id},{},'W2-OTHERBATCH');console.log('W2 OTHERBATCH',sum(r));console.log('    job:',await job(r));
 // same batch
 const s=(await members(9311)).find(x=>x.name===p.name);
 r=await post('TRN1',9311,{name:s.name,email:s.email,phone:s.roster.phone_number,emp:s.roster.employee_id},{},'W2-SAME');console.log('W2 SAME     ',sum(r));console.log('    job:',await job(r));
 // pool break / perf-deact
 for(const [tag,name] of [['POOL-BREAK','QA Bulk Mumbai 148'],['POOL-PERF-DEACT','QA Bulk Mumbai 159']]){const c=await crm('ADM',name);
   r=await post('TRN1',9311,{name,email:c.email,phone:c.phone_number.replace('+91','')},{},'W2-'+tag);console.log('W2',tag,sum(r));console.log('    job:',await job(r));}
})();
