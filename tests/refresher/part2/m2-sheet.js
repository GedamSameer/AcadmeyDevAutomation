const {L,bid,TRACK,crm,members,sheet,rowFromTrainee}=require('./ids');
const sum=r=>{const j=r.j||{};const rep=(j.report||[])[0]||{};return `${r.status} ${j.code||''} ${j.error||''} ${j.summary?JSON.stringify(j.summary):''} acct=${rep.account} onb=${rep.onboarded} ${rep.reason||''} ${rep.warning||''}`.trim().slice(0,380);};
const liveRow=async(n)=>{const c=await crm('ADM','QA Bulk Mumbai '+n);return {c,row:[c.first_name,c.phone_number.replace('+91',''),'trainee','','HINDI','QARF-C5-'+n,'','Male','6','VT'+n,'15-09-1995']};};
const st=async(batchNo,name)=>{const x=(await members(batchNo)).find(m=>m.name===name);return x?`${x.trainingTag} n=${x.refresherCount} prev=${(x.previousBatches||[]).length}`:'(not in batch)';};
(async()=>{await L.init();
 // NEW via sheet into existing batch 9311
 const p=L.newPerson('W5-new');let r=await sheet('ONB',9311,[L.rowOf(p)],{},'W5-NEW');console.log('W5 NEW         ',sum(r),'|',await st(9311,p.name));
 // LIVE via sheet (needs explicit decision? 'existing' kind is only informational)
 let {c,row}=await liveRow(103);
 r=await sheet('ONB',9311,[row],{},'W5-LIVE');console.log('W5 LIVE        ',sum(r),'|',await st(9311,c.first_name));
 const c2=await crm('ADM',c.first_name);console.log('   CRM after:',c2.is_active,c2.role_name);
 // SAME batch
 const same=(await members(9311)).find(m=>m.name===p.name);
 r=await sheet('ONB',9311,[rowFromTrainee(same)],{},'W5-SAME-nodecision');console.log('W5 SAME none   ',sum(r));
 r=await sheet('ONB',9311,[rowFromTrainee(same)],{rowDecisions:{[rowFromTrainee(same)[1].slice(-10)]:'update'}},'W5-SAME-update');console.log('W5 SAME update ',sum(r));
 // RUNNING: ONB move / ADM move already shown; do TRN1 and ONB with 'move'
 const run=await members(9317);
 for(const who of ['ONB','TRN1']){const t=run[run.findIndex(x=>x.batchId===bid[9317])];const row=rowFromTrainee(t);r=await sheet(who,9312,[row],{rowDecisions:{[row[1].slice(-10)]:'move'}},'W5-RUN-move-'+who);console.log('W5 RUN move',who,sum(r));}
 // POOL: break + perf deact
 for(const [tag,name] of [['POOL-BREAK','QA Bulk Mumbai 148'],['POOL-PERF-DEACT','QA Bulk Mumbai 158']]){const c=await crm('ADM',name);const row=[name,c.phone_number.replace('+91',''),'trainee','','HINDI','QARF-X','','Male','6','VT1','15-09-1995'];
   r=await sheet('ONB',9311,[row],{},'W5-'+tag);console.log('W5',tag,sum(r));}
 // OTHER DEACTIVATED: no decision / skip
 for(const name of ['bhaumik','QA Test']){const r0=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(name),undefined,'lookup');const u=r0.j.users.find(x=>x.is_active===false&&/deactivated/.test(x.email));
   const row=[u.first_name,u.phone_number.replace('+91',''),'trainee','','HINDI',u.employee_id||'QAX1','','Male','6','VT1','15-09-1995'];
   r=await sheet('ONB',9311,[row],{},'W5-DEACT-nodecision-'+name);console.log('W5 DEACT none',name,sum(r));
   r=await sheet('ONB',9311,[row],{rowDecisions:{[row[1].slice(-10)]:'skip'}},'W5-DEACT-skip-'+name);console.log('W5 DEACT skip',name,sum(r));
   const u2=(await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(u.email),undefined,'lookup')).j.users[0];console.log('    still active?',u2.is_active);}
})();
