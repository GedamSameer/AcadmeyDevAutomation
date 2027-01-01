const L=require('./lib3');(async()=>{await L.init(['ADM']);const c=(await L.api('ADM','GET','/api/tenant')).j.config;
 for(const t of c.tracks){const ks=Object.keys(t).filter(k=>/recert|certif|program/i.test(k));if(ks.length)console.log(t.id,t.name,JSON.stringify(Object.fromEntries(ks.map(k=>[k,t[k]]))).slice(0,300));}
 const q=c.tracks.find(x=>x.id==='cms-mxfniss1-t5n6m');console.log(Object.keys(q).join(','));})();
