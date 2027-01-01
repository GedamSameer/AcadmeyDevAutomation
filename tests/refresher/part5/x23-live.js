// X2/X3 on a live call: trainer1 hosts a review call for its own QA trainee; QA2, ONB, TRN2 and ADM
// (none of them the call's QA) each try to record a result. Calibration form, to avoid cert side effects.
const fs=require('fs');const {login}=require('./lib');(async()=>{const out=[];
const T1=await login('refreshertrainer1@traya.health');const S={QA2:await login('refresherqa2@traya.health'),ONB:await login('refresheronboarding@traya.health'),TRN2:await login('refreshertrainer2@traya.health'),ADM:await login('refresheradmin2@traya.health')};
const TR='tr-fbbb8489',FORM='form_pc_male_07_calibration';
const c=await T1.call('POST','/api/meetings',{traineeId:TR});const mid=c.json?.meetingId;out.push({step:'TRN1 creates review call for own trainee',status:c.status,mid,resp:c.text.slice(0,160)});
if(!mid){console.log(JSON.stringify(out,null,1));return;}
const count=async()=>((await S.ADM.call('GET',`/api/cms/forms/${FORM}/submissions?meetingId=${mid}`)).json?.submissions||[]);
const t1=await T1.call('GET',`/api/meetings/${mid}/token?probe=true`);out.push({step:'TRN1 (host) token',status:t1.status});
for(const r of ['QA2','ONB','TRN2','ADM']){const s=S[r];
  const tk=await s.call('GET',`/api/meetings/${mid}/token?probe=true`);
  const body={formId:FORM,meetingId:mid,traineeId:TR,traineeName:'QA P1 New Trainer View',slotIndex:0,answers:{note:'QA-SEC PART5 probe: ignore'},score:0,totalPossible:100,passed:false};
  const b=(await count()).length;const sb=await s.call('POST',`/api/cms/forms/${FORM}/submissions`,body);const a=await count();
  out.push({x:r==='ADM'?'X3':'X2',role:r,account:s.email,token:tk.status+' '+tk.text.slice(0,90),submit:sb.status,resp:sb.text.slice(0,260),before:b,after:a.length,at:sb.at,newSub:a.length>b?a[a.length-1]:null});}
const e=await T1.call('PATCH','/api/meetings',{meetingId:mid,action:'end'});out.push({step:'TRN1 ends call',status:e.status});
console.log(JSON.stringify(out,null,1));fs.writeFileSync('x23-live.json',JSON.stringify(out,null,1));})();
