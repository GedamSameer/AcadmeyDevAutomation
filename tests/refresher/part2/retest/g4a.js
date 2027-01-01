const {L,sheet,addExisting,members,rowFromTrainee,bid,TRACK}=require('../ids');
const g=async id=>(await L.api('ADM','GET','/api/trainees/'+id,undefined,'rt-g')).j;
const cert=t=>{const x=t.trainee||t;return JSON.stringify({cert:x.certification&&x.certification.status,decided:x.certification&&x.certification.decidedAt,tag:x.trainingTag,batch:x.batchId,st:x.academyStatus,done:(x.completedSessionIds||[]).length,prev:(x.previousBatches||[]).length});};
(async()=>{await L.init();
 const Z='tr-0836300f',T='tr-cbeb63e1',Y='tr-d75e3125';
 for(const id of [Z,T,Y]){const t=await g(id);console.log(id,t.name,cert(t));}
 // W1: new-trainee form with a GRAD's details (TRN1)
 const z=await g(Z);const zm=(await members(9312)).find(m=>m.id===Z);const row=rowFromTrainee(zm);
 let v=await sheet('TRN1',9314,[row],{},'RT-G4-W1',true);console.log('W1 validate',v.status,JSON.stringify(v.j.issues));
 let r=await sheet('TRN1',9314,[row],{},'RT-G4-W1-form');console.log('W1 form   ',r.status,JSON.stringify(r.j.summary),(r.j.report||[])[0]&&r.j.report[0].reason);
 // W2: CSV with GRAD email (TRN1) into 9314
 const email=zm.roster&&zm.roster.email||zm.email;console.log('  email',email);
 r=await L.api('TRN1','POST',`/api/batches/${bid[9314]}/onboard-csv`,{candidates:[{name:zm.name,email:email,phone:String((zm.roster||{}).phone_number||'').replace('+91',''),employeeId:(zm.roster||{}).employee_id||'',role:'Trainee',trainingRole:'trainee',gender:'Male',dob:'15-09-1995',versantScore:'6',versantTin:'123456',language:'HINDI'}],partnerCode:'TR',cityCode:'BA'},'RT-G4-W2');
 console.log('W2 csv    ',r.status,JSON.stringify(r.j));
 await new Promise(x=>setTimeout(x,4000));
 const jid=r.j&&r.j.jobId;if(jid){const j=await L.api('TRN1','GET','/api/jobs/'+jid,undefined,'RT-G4-W2-job');console.log('  job',j.status,JSON.stringify(j.j).slice(0,500));}
 console.log('after W1/W2 Zoya:',cert(await g(Z)));
 // W3: Start wizard "Add to refresher batch" == onboard-existing from a not-started batch (TRN1)
 const tcrm=(await L.api('ADM','GET','/api/crm-users?search=qap275729trba',undefined,'rt-lk')).j.users[0];
 r=await addExisting('TRN1',9314,tcrm,{},'RT-G4-W3');console.log('W3 wizard ',r.status,r.j.trainingTag,r.j.message);
 console.log('after W3 Tara:',cert(await g(T)));
})();
