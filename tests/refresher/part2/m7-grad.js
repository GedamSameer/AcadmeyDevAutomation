const {L,bid,crm,addExisting,members,move,sheet,rowFromTrainee}=require('./ids');
(async()=>{await L.init();
 const bs=(await L.api('ADM','GET','/api/batches')).j;bid[9320]=bs.find(b=>b.name.endsWith(' 9320')).id;
 const m=await members(9320);const g=n=>m.find(x=>x.name.includes(n));
 const show=async(id,label)=>{const t=(await L.api('ADM','GET','/api/trainees/'+id,undefined,'detail')).j.trainee;console.log(label,'tag',t.trainingTag,'n',t.refresherCount,'batch',t.batchId,'cert',JSON.stringify(t.certification&&{s:t.certification.status,d:t.certification.decidedAt}),'prev',JSON.stringify((t.previousBatches||[]).map(p=>({b:p.batchName,st:p.status,cert:p.certifiedAt,c:p.certification&&p.certification.status}))));};
 const a=g('Tara'),b=g('Yash'),c=g('Zoya');
 // W4 add existing: trainer refused, admin confirm
 const u=await crm('ADM',a.name);
 let r=await addExisting('TRN1',9312,u,{},'GRAD-W4-TRN1');console.log('W4 GRAD TRN1',r.status,r.j.code,(r.j.error||r.j.message||'').slice(0,160));
 r=await addExisting('ADM',9312,u,{},'GRAD-W4-ADM');console.log('W4 GRAD ADM',r.status,r.j.code,(r.j.error||r.j.message||'').slice(0,160),r.j.confirmable);
 r=await addExisting('ADM',9312,u,{confirmMove:true},'GRAD-W4-ADM-confirm');console.log('W4 GRAD ADM+confirm',r.status,(r.j.message||r.j.error||'').slice(0,200),r.j.trainingTag,r.j.progressReset);
 await show(a.id,' Tara after W4:');
 r=await addExisting('ADM',9312,u,{confirmMove:true},'GRAD-W4-again');console.log('W4 GRAD again',r.status,(r.j.message||r.j.error||'').slice(0,120),r.j.alreadyInBatch);
 // W6 move
 r=await move('ADM',b.id,9311,{},'GRAD-W6-ADM');console.log('W6 GRAD ADM',r.status,(r.j.message||r.j.error||'').slice(0,200));await show(b.id,' Yash after W6:');
 // W5 sheet move
 const row=rowFromTrainee(c);r=await sheet('ADM',9312,[row],{rowDecisions:{[row[1].slice(-10)]:'move'}},'GRAD-W5-ADM');console.log('W5 GRAD ADM move',r.status,JSON.stringify((r.j.report||[{}])[0]).slice(0,300));await show(c.id,' Zoya after W5:');
})();
