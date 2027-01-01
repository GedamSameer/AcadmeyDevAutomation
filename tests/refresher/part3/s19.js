const L=require('./lib3');(async()=>{await L.init(['ADM','TRN1']);
 const B='batch-698e4065';
 let r=await L.api('ADM','GET','/api/batches/'+B,undefined,'S1.8-verify');let b=r.j.batch;console.log('type',b.type,'unlocked',Object.keys(b.unlockedSessions).map(k=>k.split('-').pop()).join(','));
 const u={...b.unlockedSessions};for(let i=1;i<=12;i++){const k='cms-mxfniss1-t5n6m-s'+i;if(!u[k])u[k]={by:'refresheradmin2@traya.health',at:new Date().toISOString()};}
 r=await L.api('ADM','PATCH','/api/batches/'+B,{unlockedSessions:u},'S1.9-unlock-all');console.log('unlock all',r.status);
 r=await L.api('ADM','GET','/api/cms/tracks/cms-mxfniss1-t5n6m',undefined,'track');console.log(r.status,JSON.stringify(r.j).slice(0,300));
})();
