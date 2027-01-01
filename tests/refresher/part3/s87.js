const L=require('./lib3');const {H}=L;const ids=require('./ids.json');const J=o=>JSON.stringify(o===undefined?null:o).slice(0,350);
(async()=>{await L.init(['ADM']);
 const A=ids[9408];const ms=await H.members(A);console.log('9408 members',ms.map(m=>m.name+'|'+m.trainingTag+'|'+m.email).join(' ; '));
 let r=await L.api('ADM','POST',`/api/batches/${A}/start`,{},'S8.7-start-9408');console.log('S8.7 start',r.status,J(r.j));
 // S8.8 stale write
 const B='batch-c477dd8e';const bOld=await H.batch(B);const ver=Object.keys(bOld).filter(k=>/version|updatedAt|etag|rev/i.test(k));console.log('version keys',ver.join(','),ver.map(k=>bOld[k]).join(','));
 const mem=(await H.members(B)).find(x=>x.name.includes('Rohan268'));
 r=await L.api('ADM','POST',`/api/trainees/${mem.id}/move-batch`,{toBatchId:'batch-3b07d5c3',force:false,resetProgress:false,confirmMove:true},'S8.8-move-in-other-tab');console.log('S8.8 move',r.status);
 r=await L.api('ADM','PUT','/api/batches/'+B,{...bOld,notes:'stale write'},'S8.8-stale-put');console.log('S8.8 stale PUT',r.status,J(r.j));
 const inB=(await H.members(B)).some(x=>x.id===mem.id),in7=(await H.members('batch-3b07d5c3')).some(x=>x.id===mem.id);console.log('after: Rohan268 in 9413?',inB,'in 9407?',in7);
 // retry using fresh copy
 const bNew=await H.batch(B);r=await L.api('ADM','PUT','/api/batches/'+B,{...bNew},'S8.8-fresh-put');console.log('fresh PUT',r.status);
 console.log('still in 9407?',(await H.members('batch-3b07d5c3')).some(x=>x.id===mem.id));
})();
