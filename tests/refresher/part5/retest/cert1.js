const fs=require('fs');const {login}=require('../lib');(async()=>{const F=JSON.parse(fs.readFileSync('fixtures2.json','utf8')),B=F.batch,Q=F.qa;
const A=await login('refresheradmin2@traya.health'),QA3=await login(Q.QA3.email),QA2=await login(Q.QA2.email);
const t=F.trainees[0].id;const mid='qa-meet-'+t+'-cert',bmid='qa-meet-'+t;
for(const [n,s] of [['ADM',A],['QA3',QA3]]){let r=await s.call('GET','/api/meetings?mine=true');console.log(n,'mine',r.status,(r.json?.meetings||[]).filter(m=>m.batchId===B).map(m=>m.meetingId+':'+m.status).join(',')||r.text.slice(0,200));}
let r=await QA3.call('GET',`/api/meetings/${mid}/token`);console.log('QA3 cert token',r.status,r.text.slice(0,300));
r=await QA2.call('GET',`/api/meetings/${bmid}/token`);console.log('QA2 buddy token',r.status,r.text.slice(0,200));
r=await A.call('GET',`/api/cms/forms/form_month1_v2_cert/submissions?meetingId=${mid}`);console.log('subs',r.status,r.text.slice(0,100));
const body={formId:'form_month1_v2_cert',meetingId:mid,traineeId:t,traineeName:F.trainees[0].name,batchId:B,slotIndex:0,answers:{q_cert_8:'probe'}};
r=await QA3.call('POST','/api/cms/forms/form_month1_v2_cert/submissions',body);console.log('QA3 submit (dry, expect business rule)',r.status,r.text.slice(0,300));
})();
