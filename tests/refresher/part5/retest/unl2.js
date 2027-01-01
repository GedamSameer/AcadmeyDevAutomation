const fs=require('fs');const {login}=require('../lib');(async()=>{const F=JSON.parse(fs.readFileSync('fixtures2.json','utf8')),B=F.batch;
const A=await login('refresheradmin2@traya.health'),Q3=await login(F.qa.QA3.email);
const b=(await A.call('GET','/api/batches/'+B)).json.batch;
const o=(await A.call('GET','/api/tracks/'+b.trackId+'/outline')).json;console.log(JSON.stringify(o.sessions).slice(0,700));
const today=F.date;
let r=await A.call('PATCH','/api/batches/'+B,{dailyUnlock:{[today]:'unlocked'}});console.log('unlock day',r.status,r.text.slice(0,120));
const t=F.trainees[1],mid='qa-meet-'+t.id+'-cert';
r=await Q3.call('POST','/api/cms/forms/form_month1_v2_cert/submissions',{formId:'form_month1_v2_cert',meetingId:mid,traineeId:t.id,traineeName:t.name,batchId:B,slotIndex:1,answers:{q_cert_8:'control'},score:0,totalPossible:100,passed:false});console.log('QA3 control',r.status,r.text.slice(0,200));})();
