const {L,bid,TRACK,crm,members,trainee,formAdd,rowFromTrainee,sheet}=require('./ids');
const sum=r=>{const j=r.j||{};const rep=(j.report||[])[0]||{};return `${r.status} ${j.code||''} ${j.error||''} ${j.summary?JSON.stringify(j.summary):''} ${rep.account?('acct='+rep.account+' onb='+rep.onboarded):''} ${rep.reason||''} ${rep.warning||''}`.trim().slice(0,420);};
(async()=>{await L.init();
 const out={};
 // a. NEW via form
 const p=L.newPerson('W1-new');let r=await formAdd('TRN1',9311,p,{},'W1-NEW');console.log('W1 NEW           ',sum(r));
 const em=p.emp.toLowerCase()+'trba@partner.traya.health';const u=await crm('ADM',p.name);
 console.log('   CRM:',u&&JSON.stringify({is_active:u.is_active,role:u.role_name,house:u.house,loc:u.location,meta:u.meta}));
 const m=(await members(9311)).find(x=>x.name===p.name);console.log('   trainee tag:',m&&m.trainingTag,'n=',m&&m.refresherCount);
 // b. LIVE person data through the form (validate shows the block, onboard is what the UI would call after "Use add existing")
 const live=await crm('ADM','QA Bulk Mumbai 102');
 const lrow=['QA Bulk Mumbai 102',live.phone_number.replace('+91',''),'trainee','','HINDI','QARF-C5-102','','Male','6','VT1020','15-09-1995'];
 r=await sheet('TRN1',9311,[lrow],{},'W1-LIVE-validate',true);console.log('W1 LIVE validate ',r.status,JSON.stringify(r.j.issues));
 // c. running-batch person
 const run=(await members(9317));const r1=run[0];
 r=await sheet('TRN1',9311,[rowFromTrainee(r1)],{},'W1-RUN-validate',true);console.log('W1 RUN validate  ',r.status,JSON.stringify(r.j.issues.map(i=>i.kind+':'+(i.choices||'')+' '+i.message.slice(0,140))));
 r=await formAdd('TRN1',9311,{name:r1.name,phone:r1.roster.phone_number,emp:r1.roster.employee_id,gender:'Male',score:'6',tin:'123456',dob:r1.roster.dob},{},'W1-RUN');console.log('W1 RUN onboard   ',sum(r));
 // d. same batch
 const s1=(await members(9311)).find(x=>x.name===p.name);
 r=await formAdd('TRN1',9311,{name:s1.name,phone:s1.roster.phone_number,emp:s1.roster.employee_id,gender:'Male',score:'6',tin:'123456',dob:s1.roster.dob},{},'W1-SAME');console.log('W1 SAME onboard  ',sum(r));
 r=await sheet('TRN1',9311,[rowFromTrainee(s1)],{},'W1-SAME-validate',true);console.log('W1 SAME validate ',JSON.stringify(r.j.issues.map(i=>i.kind+' '+i.message.slice(0,160))));
 // e. pool break, perf+deactivated, other deactivated CRM
 for(const [tag,name] of [['POOL-BREAK','QA Bulk Mumbai 148'],['POOL-PERF-DEACT','QA Bulk Mumbai 158'],['DEACT-OTHER','QA Test']]){
   const c=await crm('ADM',name);const row=[name,(c.phone_number||'').replace('+91','')||'1098701999','trainee','','HINDI','QARF-X','','Male','6','VT1','15-09-1995'];
   r=await sheet('TRN1',9311,[row],{},'W1-'+tag+'-validate',true);console.log('W1',tag,'validate',JSON.stringify(r.j.issues.map(i=>i.kind+' '+i.message.slice(0,170))));
 }
})();
