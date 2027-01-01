const L=require('./lib3');(async()=>{await L.init(['ADM','TRN1','ONB']);
 const bs=(await L.api('ADM','GET','/api/batches')).j;
 const by={};for(const b of bs){by[b.trackId]=(by[b.trackId]||[]);by[b.trackId].push(b.name)}
 for(const k in by)console.log(k,by[k].length,by[k][0]);
 console.log(JSON.stringify(bs.find(b=>/9301/.test(b.name))).slice(0,1200));
 for(const p of ['/api/tracks','/api/cms/tracks','/api/modules','/api/cms/modules','/api/onboarding/modules','/api/bulk-data/options']){const r=await L.api('ONB','GET',p);console.log(p,r.status,JSON.stringify(r.j).slice(0,600));}
})();
