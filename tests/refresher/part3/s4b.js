const L=require('./lib3');const {H}=L;const ids=require('./ids.json');(async()=>{await L.init(['ADM']);
 const ms=await H.members(ids[9401]);const ok=ms.filter(t=>t.certification&&t.certification.status==='passed');
 console.log('passed',ok.map(t=>t.name+':'+t.certifiedAt));
 for(const t of ok){if(!t.certifiedAt){const r=await H.makeCertified(t.id,'S4-grad');console.log(t.name,JSON.stringify(r));}}
 const m2=await H.members(ids[9401]);console.log(m2.filter(t=>t.certifiedAt).map(t=>t.name));
})();
