// node unl.js <batchId> <upTo>  : start if needed + unlock sessions 1..upTo by order
const L=require('./lib3');(async()=>{await L.init(['ADM','TRN1']);
 const B=process.argv[2];let r=await L.api('ADM','GET','/api/batches/'+B,undefined,'unl-get');let b=r.j.batch;
 if(!b.startedAt){r=await L.api('TRN1','POST',`/api/batches/${B}/start`,{},'unl-start');console.log('start',r.status,JSON.stringify(r.j));b=(await L.api('ADM','GET','/api/batches/'+B)).j.batch;}
 const t=(await L.api('ADM','GET','/api/tenant')).j.config.tracks.find(x=>x.id===b.trackId);const ss=t.sessions.sort((a,c)=>a.order-c.order);
 const u={...b.unlockedSessions};const n=+process.argv[3]||ss.length;for(const s of ss.slice(0,n))if(!u[s.id])u[s.id]={by:'refresheradmin2@traya.health',at:new Date().toISOString()};
 r=await L.api('ADM','PATCH','/api/batches/'+B,{unlockedSessions:u},'unl-patch');console.log('unlock',r.status,Object.keys(u).length);
})();
