const fs=require('fs');const {login}=require('./lib');(async()=>{const A=await login('refresheradmin2@traya.health'),Q=await login('refresherqa2@traya.health');const out=[];
const c=await A.call('POST','/api/meetings',{traineeId:'tr-b582ccea'});const mid=c.json?.meetingId||c.json?.meeting?.meetingId;out.push({step:'ADM creates review call',status:c.status,mid,resp:c.text.slice(0,200)});
if(mid){
 for(const [n,s] of [['ADM',A],['QA2',Q]]){const t=await s.call('GET',`/api/meetings/${mid}/token?probe=true`);out.push({step:n+' token',status:t.status,resp:t.text.slice(0,160).replace(/"token":"[^"]+"/,'"token":"…"')});}
 const sb=await Q.call('POST','/api/cms/forms/form_month1_v2_cert/submissions',{formId:'form_month1_v2_cert',meetingId:mid,traineeId:'tr-b582ccea',slotIndex:0,answers:{q_cert_8:'QA-SEC PART5 probe: ignore'}});out.push({step:'QA2 submits on a call it is not part of',status:sb.status,resp:sb.text.slice(0,200),at:sb.at});
 const e=await A.call('PATCH','/api/meetings',{meetingId:mid,action:'end'});out.push({step:'ADM ends call',status:e.status});
 const n=((await A.call('GET',`/api/cms/forms/form_month1_v2_cert/submissions?meetingId=${mid}`)).json?.submissions||[]).length;out.push({step:'submissions on that call',count:n});}
console.log(JSON.stringify(out,null,1));fs.writeFileSync('x23-control.json',JSON.stringify(out,null,1));})();
