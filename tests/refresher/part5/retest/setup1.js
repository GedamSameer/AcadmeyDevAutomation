// Retest setup 1: create a new refresher batch (3 trainees) and start it; save ids to fixtures2.json
const fs=require('fs');const {login}=require('../lib');
const rnd=n=>Array.from({length:n},()=>Math.floor(Math.random()*10)).join('');
(async()=>{
 const ONB=await login('refresheronboarding@traya.health'),T1=await login('refreshertrainer1@traya.health'),A=await login('refresheradmin2@traya.health');
 const BN='9511',TRACK='cms-mxfniss1-t5n6m';
 const ps=[0,1,2].map(i=>({name:`QA RT5 Sec ${['Aarav','Diya','Kabir'][i]}${rnd(3)}`,phone:'9'+rnd(9),emp:`QART5${rnd(5)}`,gender:i%2?'Female':'Male',score:'6',tin:rnd(6),dob:'15-09-1995'}));
 const rows=ps.map(p=>[p.name,p.phone,'trainee','','HINDI',p.emp,'',p.gender,p.score,p.tin,p.dob]);
 const today=new Date(Date.now()+198e5).toISOString().slice(0,10);
 const header={reportingManager:'refreshertrainer1@traya.health',teamLeader:'refreshertrainer1@traya.health',teamLeaderName:'Refresher Trainer1',role:'chat',group:'Online / Probeg',trackId:TRACK,house:'Outsource',location:'Bangalore',partnerCode:'TR',cityCode:'BA',batchNo:BN,partnerName:'Traya',doj:today,trainingStart:today,batchType:'induction'};
 const v=await ONB.call('POST','/api/bulk-data/validate',{rows,header,codes:{partnerCode:'TR',cityCode:'BA',house:'Outsource'}});console.log('validate',v.status,v.text.slice(0,300));
 const o=await ONB.call('POST','/api/bulk-data/onboard',{rows,header,allowExistingBatch:false,asJob:false});console.log('onboard',o.status,o.text.slice(0,600));
 fs.writeFileSync('onboard.json',JSON.stringify({status:o.status,res:o.json||o.text},null,1));
})();
