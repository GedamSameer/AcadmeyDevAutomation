// Read-only: capture "before" state of every Part 5 target as academy admin.
const fs=require('fs');const {login}=require('./lib');
(async()=>{const a=await login('refresheradmin2@traya.health');const F={};
const bs=(await a.call('GET','/api/batches')).json;const list=bs.batches||bs;
for(const id of ['batch-2bcc5301','batch-726bb2b7','batch-ca1fbc0d','batch-eeaee316'])F[id]=list.find(x=>x.id===id);
const ts=await a.call('GET','/api/trainees/tr-6234c5db');F.trainee=ts.json?.trainee;console.log('trainee',ts.status,Object.keys(F.trainee||{}).length);
const tr=await a.call('GET','/api/tracks/'+F['batch-ca1fbc0d'].trackId+'/outline');console.log('outline',tr.status,tr.text.slice(0,300));F.outline=tr.json;
const pr=await a.call('GET','/api/cms/programs?component=certificate&page=1&limit=50');console.log('programs',pr.status,pr.text.slice(0,400));F.programs=pr.json;
const q=await a.call('GET','/api/cms/questions');console.log('questions',q.status,q.text.slice(0,300));
const mc=await a.call('GET','/api/maker-checker');console.log('mc',mc.status,(mc.json?.requests||[]).length,JSON.stringify((mc.json?.requests||[])[0]||{}).slice(0,300));F.mc=(mc.json?.requests||[]).slice(0,3);
const u=await a.call('GET','/api/users');console.log('users',u.status,u.text.slice(0,300));
for(const p of ['/api/cms/forms/form_month1_v2_cert/submissions?meetingId=qa-meet-tr-6234c5db-cert','/api/cms/forms/form_month1_v2_cert/submissions?meetingId=qa-meet-tr-6234c5db']){const s=await a.call('GET',p);console.log(p,s.status,(s.json?.submissions||[]).length);}
const m=await a.call('GET','/api/meetings?traineeId=tr-6234c5db');console.log('meetings of fixture',m.status,JSON.stringify(m.json).slice(0,600));F.fixtureMeetings=m.json?.meetings;
fs.writeFileSync('fixtures.json',JSON.stringify(F,null,1));})();
