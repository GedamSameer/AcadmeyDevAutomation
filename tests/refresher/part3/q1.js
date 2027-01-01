const L=require('./lib3');(async()=>{await L.init(['ADM','TRN1']);
 const r=await L.api('ADM','GET','/api/batches',undefined,'list');console.log(r.status,Object.keys(r.j||{}));
 const bs=r.j.batches||r.j;console.log(bs.length);
 console.log(bs.filter(b=>/9[2-9]\d\d/.test(b.name||b.batchNo||'')).map(b=>[b.id,b.name,b.batchType,b.status,b.startedAt?1:0,(b.traineeCount??b.memberCount)].join(' | ')).join('\n'));
 console.log(JSON.stringify(bs[0]).slice(0,1500));
})();
