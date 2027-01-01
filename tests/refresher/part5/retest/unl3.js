const fs=require('fs');const {login}=require('../lib');(async()=>{const F=JSON.parse(fs.readFileSync('fixtures2.json','utf8')),B=F.batch;
const A=await login('refresheradmin2@traya.health'),Q3=await login(F.qa.QA3.email);
const b=(await A.call('GET','/api/batches/'+B)).json.batch;const tid=b.trackId;
const un={...b.unlockedSessions,[tid+'-s12']:{by:'refresheradmin2@traya.health',at:new Date().toISOString()}};
let r=await A.call('PATCH','/api/batches/'+B,{unlockedSessions:un});console.log('unlock s12',r.status,r.text.slice(0,100));
const t=F.trainees[1],mid='qa-meet-'+t.id+'-cert';
r=await Q3.call('POST','/api/cms/forms/form_month1_v2_cert/submissions',{formId:'form_month1_v2_cert',meetingId:mid,traineeId:t.id,traineeName:t.name,batchId:B,slotIndex:1,answers:{q_cert_8:'QA-SEC retest control'},score:0,totalPossible:100,passed:false});console.log('QA3 control',r.status,r.text.slice(0,250));
})();
