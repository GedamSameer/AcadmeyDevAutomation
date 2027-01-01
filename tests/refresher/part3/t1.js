const L=require('./lib3');(async()=>{await L.init(['ADM']);
 const r=await L.api('ADM','GET','/api/tenant',undefined,'tenant');
 for(const t of r.j.config.tracks){const ss=t.sessions||[];const bu=ss.filter(e=>e.id==='buddy-up'||e.mode==='buddy-up'||(e.resources||[]).some(x=>x.type==='buddy-up')).map(s=>s.id.split('-').pop());const ce=ss.filter(e=>(e.resources||[]).some(x=>x.type==='certificate')).map(s=>s.id.split('-').pop());if(bu.length||ce.length)console.log(t.id,t.name,'sessions',ss.length,'buddy',bu,'cert',ce);}
 console.log('recert cfg',JSON.stringify(r.j.config.recertificate).slice(0,300));
})();
