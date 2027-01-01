const fs=require('fs');const {login}=require('../lib');(async()=>{const F=JSON.parse(fs.readFileSync('fixtures2.json','utf8')),B=F.batch;
const A=await login('refresheradmin2@traya.health'),Q3=await login(F.qa.QA3.email);
let b=(await A.call('GET','/api/batches/'+B)).json.batch;const tid=b.trackId;let un={...b.unlockedSessions};
for(let i=2;i<=12;i++){un={...un,[`${tid}-s${i}`]:{by:'refresheradmin2@traya.health',at:new Date().toISOString()}};const r=await A.call('PATCH','/api/batches/'+B,{unlockedSessions:un});if(r.status!==200){console.log('s'+i,r.status,r.text.slice(0,150));break;}}
b=(await A.call('GET','/api/batches/'+B)).json.batch;console.log('unlocked',Object.keys(b.unlockedSessions).length);
const t=F.trainees[1],mid='qa-meet-'+t.id+'-cert';
const r=await Q3.call('POST','/api/cms/forms/form_month1_v2_cert/submissions',{formId:'form_month1_v2_cert',meetingId:mid,traineeId:t.id,traineeName:t.name,batchId:B,slotIndex:1,answers:{q_cert_8:'QA-SEC retest control'},score:0,totalPossible:100,passed:false});console.log('QA3 control',r.status,r.text.slice(0,250));
})();
