const L=require('./lib3');const {H}=L;const B='batch-c477dd8e';(async()=>{await L.init(['ADM','TRN1','ONB']);
 await H.unlock(B,4);const b=await H.batch(B);console.log('unlocked',Object.keys(b.unlockedSessions).map(k=>k.split('-').pop()).join(','),'startedAt',b.startedAt);
 const p=L.newPerson('S75');const row=L.rowOf(p);
 let r=await L.api('ONB','POST','/api/bulk-data/onboard',{rows:[row],header:L.header(9413,L.TRACK,'mixed'),allowExistingBatch:true,asJob:false,targetBatchId:B},'S7.5-add-late');console.log('add',r.status,JSON.stringify(r.j&&r.j.summary),JSON.stringify(r.j).slice(0,300));
 const t=(await H.members(B)).find(x=>x.name===p.name);console.log('new trainee',t&&t.id);
 console.log(JSON.stringify(Object.fromEntries(Object.entries(t||{}).filter(([k])=>/catch|pace|unlock|join|late|day|start/i.test(k)))));
 if(t){const d=(await L.api('ADM','GET','/api/trainees/'+t.id)).j.trainee;console.log(Object.keys(d).join(','));}
 const ml=await L.api('ADM','GET',`/api/batches/${B}/members`,undefined,'members-endpoint');const m=(ml.j.members||[]).find(x=>x.name===p.name);console.log(JSON.stringify(m).slice(0,600));
 require('fs').writeFileSync('s75.json',JSON.stringify({id:t&&t.id,email:p.emp.toLowerCase()+'trba@partner.traya.health',name:p.name}));
})();
