const {L,bid,TRACK,crm,members}=require('./ids');
const cand=(o)=>({name:o.name,email:o.email,phone:o.phone||'',employeeId:o.emp||'',role:'Trainee',trainingRole:'trainee',gender:'Male',dob:'15-09-1995',versantScore:'6',versantTin:'123456',language:'HINDI'});
const post=async(who,batchNo,c,tag)=>L.api(who,'POST',`/api/batches/${bid[batchNo]}/onboard-csv`,{candidates:[cand(c)],partnerCode:'INH',cityCode:'',inputRows:undefined},tag);
const job=async(r)=>{if(!r.j||!r.j.jobId)return JSON.stringify(r.j).slice(0,300);for(let i=0;i<12;i++){await new Promise(s=>setTimeout(s,2500));const j=await L.api('ADM','GET','/api/onboarding/jobs/'+r.j.jobId,undefined,'job');const x=j.j&&j.j.job;if(x&&!/initiated|in_progress/.test(x.status)){return x.candidates.map(c=>Object.entries(c.steps).map(([k,s])=>k+':'+s.status+(s.status==='skipped'||s.error?' '+(s.detail||s.error).slice(0,150):'')).join(' | ')).join('\n      ');}}return 'pending';};
(async()=>{await L.init();
 for(const [tag,name] of [['LIVE','QA Bulk Mumbai 104'],['POOL-BREAK','QA Bulk Mumbai 148'],['POOL-PERF-DEACT','QA Bulk Mumbai 159']]){
  const c=await crm('ADM',name);const r=await post('TRN1',9318,{name,email:c.email,phone:c.phone_number.replace('+91','')},'W2inh-'+tag);console.log('W2(in-house)',tag,r.status,'\n      '+await job(r));}
 const ml=(await members(9318)).find(x=>/Mumbai 104/.test(x.name));console.log('104 in 9318:',ml&&ml.trainingTag);const lu=await crm('ADM','QA Bulk Mumbai 104');console.log('CRM 104',lu.is_active,lu.role_name);
})();
