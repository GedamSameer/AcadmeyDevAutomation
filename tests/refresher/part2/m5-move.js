const {L,bid,TRACK,crm,members,move,reenter,trainee}=require('./ids');
const sum=r=>{const j=r.j||{};return `${r.status} ${j.code||''} ${j.error||j.message||''} ${j.batchName?'->'+j.batchName:''} ${j.crossCohort?'crossCohort':''} ${j.progressReset?'progressReset':''} ${j.confirmable?'confirmable':''} ${j.roleWarning||''}`.trim().slice(0,330);};
(async()=>{await L.init();
 const m11=await members(9311);
 const newp=m11.find(x=>/W5-new|W1-new/.test(x.name));
 // NEW person, batch not started: each role
 for(const who of ['ONB','TRN2','TRN1']){const r=await move(who,newp.id,9312,{},'W6-NEW-'+who);console.log('W6 NEW',who,sum(r));}
 const nn=(await members(9312)).find(x=>x.id===newp.id);console.log('   now in 9312:',!!nn,nn&&nn.trainingTag);
 // same batch
 let r=await move('ADM',newp.id,9312,{},'W6-SAME');console.log('W6 SAME batch ADM',sum(r));
 // back
 r=await move('ADM',newp.id,9311,{},'W6-NEW-ADM-back');console.log('W6 NEW ADM back',sum(r));
 // running-batch person
 const run=(await members(9317)).find(x=>x.batchId===bid[9317]);
 for(const who of ['TRN1','ONB']){r=await move(who,run.id,9311,{},'W6-RUN-'+who);console.log('W6 RUN',who,sum(r));r=await move(who,run.id,9311,{force:true},'W6-RUN-force-'+who);console.log('W6 RUN',who,'+force',sum(r));}
 r=await move('ADM',run.id,9311,{},'W6-RUN-ADM');console.log('W6 RUN ADM',sum(r));
 r=await move('ADM',run.id,9311,{force:true},'W6-RUN-ADM-force');console.log('W6 RUN ADM +force',sum(r));
 // pool person
 const pool=(await L.api('ADM','GET','/api/trainees/pool',undefined,'pool')).j.find(x=>x.name==='QA Bulk Mumbai 148');
 r=await move('ADM',pool.traineeId,9311,{force:true},'W6-POOL-ADM');console.log('W6 POOL ADM',sum(r));
 // cross track: move a NEW person from QA Probeg (9311) to an imp-offline batch (9209? find one not started: 'Traya Bangalore Offline 9207')
 const bs=(await L.api('ADM','GET','/api/batches')).j;const off=bs.find(b=>/Offline 9207$/.test(b.name));bid[9207]=off.id;
 const x2=(await members(9311)).find(x=>/W1-new|W2-new/.test(x.name));
 r=await move('ADM',x2.id,9207,{},'W6-CROSS-ADM');console.log('W6 CROSS-track ADM',sum(r));
 r=await move('ADM',x2.id,9207,{force:true},'W6-CROSS-ADM-force');console.log('W6 CROSS-track ADM +force',sum(r));
 const after=await L.api('ADM','GET','/api/trainees/'+x2.id,undefined,'detail');const t=after.j.trainee;console.log('   after cross:',t.batchId===off.id,t.trainingTag,'role?',t.roster&&t.roster.role,JSON.stringify((t.auditHistory||[]).slice(-1)).slice(0,300));
})();
