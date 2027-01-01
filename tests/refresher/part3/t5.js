const L=require('./lib3');(async()=>{await L.init(['ADM','QA3']);
 for(const p of ['/api/meetings','/api/meetings?batchId=batch-698e4065','/api/meetings?mine=true']){const m=await L.api('ADM','GET',p,undefined,'meet');const arr=m.j.meetings||m.j;console.log(p,m.status,Array.isArray(arr)?arr.length:Object.keys(m.j));const mine=(Array.isArray(arr)?arr:[]).filter(x=>JSON.stringify(x).includes('batch-698e4065'));console.log(mine.length,JSON.stringify(mine[0]||'').slice(0,800));}
 const m=await L.api('QA3','GET','/api/meetings?mine=true');console.log('QA3 raw',m.text.slice(0,300));
})();
