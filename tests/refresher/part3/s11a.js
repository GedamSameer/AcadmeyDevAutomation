const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,400);
(async()=>{await L.init(['ADM','TRN1','QA3']);const b=await H.byNo(9414);const B=b.id;console.log('9414',B);
 const u=await H.crmByName('ADM','QA Bulk Mumbai 122');let r=await H.addExisting('ADM',B,u,{},'S11-add-live',L.TRACK_OFFLINE||'imp-offline');console.log('add live',H.sum(r));
 console.log('members',(await H.members(B)).map(m=>m.name+'|'+m.trainingTag).join(' ; '));
 r=await L.api('ADM','POST',`/api/batches/${B}/start`,{},'S11-start');console.log('start',r.status,J(r.j));
 require('fs').writeFileSync('s11.json',JSON.stringify({B}));
})();
