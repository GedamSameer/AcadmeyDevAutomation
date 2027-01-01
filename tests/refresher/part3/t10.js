const L=require('./lib3');(async()=>{await L.init(['ADM']);
 const c=(await L.api('ADM','GET','/api/tenant')).j.config;const t=c.tracks.find(x=>x.id==='cms-mxfniss1-t5n6m');
 console.log('requireCustomerReadiness',t.requireCustomerReadiness,'requiredLanguages',t.requiredLanguages,'passThreshold',t.passThreshold,'requireContent',t.requireContent);
 const tids=[...new Set(t.sessions.flatMap(s=>s.testIds))];console.log('testIds',tids);
 console.log(JSON.stringify((c.tests||[]).filter(x=>tids.includes(x.id)).map(x=>({id:x.id,keys:Object.keys(x),q:(x.questions||[]).length,pass:x.passThreshold}))).slice(0,500));
 const res=t.sessions.flatMap(s=>s.resources);console.log('resources',res.length,res.filter(r=>r.stub).length);
})();
