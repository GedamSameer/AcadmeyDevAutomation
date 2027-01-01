const L=require('./lib3');const {H}=L;const ids=require('./ids.json');
const bid={9401:'batch-698e4065',9407:'batch-3b07d5c3',9412:'batch-0c56db64',9413:'batch-c477dd8e',9405:'batch-3fe8ad83',9411:'batch-3e1d9e28',9408:ids[9408]};
const mv=async(who,tid,to,extra={},tag)=>L.api(who,'POST',`/api/trainees/${tid}/move-batch`,{toBatchId:to,force:false,resetProgress:false,...extra},tag);
const show=(l,r)=>console.log(l,r.status,JSON.stringify(r.j).slice(0,420));
(async()=>{await L.init(['ADM']);
 const meera=(await H.members(bid[9413])).find(x=>x.name.includes('Meera267'));
 let r=await mv('ADM',meera.id,bid[9407],{confirmMove:true},'S8.1-same-track-confirm');show('S8.1',r);
 let t=(await H.members(bid[9407])).find(x=>x.id===meera.id);console.log('  now in 9407:',!!t,t&&t.trainingTag,'done',t&&(t.completedSessionIds||[]).length,'cert',t&&t.certification&&t.certification.status,'prev',t&&JSON.stringify((t.previousBatches||[]).map(p=>p.batchName.slice(-4)+'/'+p.status)));
 console.log('  gone from 9413:',!(await H.members(bid[9413])).some(x=>x.id===meera.id));
 const diya=(await H.members(bid[9401])).find(x=>x.name.includes('Diya265'));
 r=await mv('ADM',diya.id,bid[9405],{confirmMove:true},'S8.2-cross-confirmMove');show('S8.2 confirmMove only',r);
 if(r.status===409&&!r.j.inLiveBatch){r=await mv('ADM',diya.id,bid[9405],{confirmMove:true,force:true},'S8.2-cross-force');show('S8.2 +force',r);}
 const b1=await H.batch(bid[9401]);console.log('  9401 slots for Diya after:',Object.entries(b1.qaAssignments||{}).map(([k,a])=>k+':'+a.slots.filter(s=>s.traineeId===diya.id).length).join(','));
 const d2=(await L.api('ADM','GET','/api/trainees/'+diya.id)).j.trainee;console.log('  Diya now: batch',d2.batchId,'track',d2.trackId,'done',(d2.completedSessionIds||[]).length,'cert',d2.certification&&d2.certification.status,'prev',JSON.stringify((d2.previousBatches||[]).map(p=>p.batchName.slice(-4)+'/'+p.status)));
})();
