const L=require('./lib3');const {H}=L;const ids=require('./ids.json');
const bid={9401:'batch-698e4065',9407:'batch-3b07d5c3',9412:'batch-0c56db64',9413:'batch-c477dd8e',9405:'batch-3fe8ad83',9411:'batch-3e1d9e28',9408:ids[9408]};
const mv=async(who,tid,to,extra={},tag)=>L.api(who,'POST',`/api/trainees/${tid}/move-batch`,{toBatchId:to,force:false,resetProgress:false,...extra},tag);
(async()=>{await L.init(['ADM','TRN1','ONB']);
 // S8.1 same-track: Meera267 from 9413 -> 9407 (both QA track, running)
 const meera=(await H.members(bid[9413])).find(x=>x.name.includes('Meera267'));console.log('Meera',meera.id,meera.trainingTag,'done',(meera.completedSessionIds||[]).length);
 let r=await mv('ADM',meera.id,bid[9407],{},'S8.1-same-track');console.log('S8.1',H.sum(r),JSON.stringify(r.j).slice(0,300));
 let t=(await H.members(bid[9407])).find(x=>x.id===meera.id);console.log('  now in 9407:',!!t,t&&t.trainingTag,'done',t&&(t.completedSessionIds||[]).length,'cert',t&&t.certification&&t.certification.status,'prev',t&&JSON.stringify((t.previousBatches||[]).map(p=>p.batchName.slice(-4)+'/'+p.status)));
 console.log('  gone from 9413:',!(await H.members(bid[9413])).some(x=>x.id===meera.id));
 // S8.2 different track: Diya265 (9401, has QA slots) -> Offline 9405
 const diya=(await H.members(bid[9401])).find(x=>x.name.includes('Diya265'));const b0=await H.batch(bid[9401]);const slots0=Object.entries(b0.qaAssignments||{}).map(([k,a])=>k+':'+a.slots.filter(s=>s.traineeId===diya.id).length);console.log('Diya',diya.id,'slots before',slots0.join(','));
 r=await mv('ADM',diya.id,bid[9405],{},'S8.2-cross-no-force');console.log('S8.2 no-force',H.sum(r),JSON.stringify(r.j).slice(0,400));
 r=await mv('ADM',diya.id,bid[9405],{force:true},'S8.2-cross-force');console.log('S8.2 force',H.sum(r),JSON.stringify(r.j).slice(0,400));
 const b1=await H.batch(bid[9401]);console.log('  9401 slots for Diya after:',Object.entries(b1.qaAssignments||{}).map(([k,a])=>k+':'+a.slots.filter(s=>s.traineeId===diya.id).length).join(','));
 const d2=(await L.api('ADM','GET','/api/trainees/'+diya.id)).j.trainee;console.log('  Diya now: batch',d2.batchId,'track',d2.trackId,'done',(d2.completedSessionIds||[]).length,'cert',JSON.stringify(d2.certification),'prev',JSON.stringify((d2.previousBatches||[]).map(p=>p.batchName.slice(-4)+'/'+p.status)));
 // S8.9 add existing person to a second batch -> move not duplicate
 const u=await H.crmByName('ADM','QA Bulk Mumbai 119');r=await H.addExisting('ADM',bid[9407],u,{},'S8.9-second-batch');console.log('S8.9 (119 is in 9413)',H.sum(r));
 if(r.j&&r.j.confirmable){r=await H.addExisting('ADM',bid[9407],u,{confirmMove:true},'S8.9-confirm');console.log('S8.9 confirm',H.sum(r));}
 const in13=(await H.members(bid[9413])).some(x=>x.name==='QA Bulk Mumbai 119'),in7=(await H.members(bid[9407])).some(x=>x.name==='QA Bulk Mumbai 119');console.log('  119 in 9413?',in13,'in 9407?',in7);
})();
