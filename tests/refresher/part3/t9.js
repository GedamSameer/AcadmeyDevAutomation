const L=require('./lib3');(async()=>{await L.init(['ADM']);
 const r=await L.api('ADM','GET','/api/trainees?limit=2000',undefined,'all');const ts=r.j.trainees;console.log(ts.length);
 const cert=ts.filter(t=>t.certifiedAt||t.academyStatus==='CERTIFIED');console.log('certifiedAt',cert.length,cert.slice(0,3).map(t=>t.name+' '+t.certifiedAt+' '+t.academyStatus));
 const att=ts.filter(t=>t.attempts&&Object.keys(t.attempts).length);console.log('with attempts',att.length);
 if(att[0]){console.log(JSON.stringify(att[0].attempts).slice(0,800));console.log(Object.keys(att[0]).join(','));}
 const x=ts.filter(t=>t.academyStatus&&t.academyStatus!=='ACTIVE').map(t=>t.academyStatus);console.log([...new Set(x)]);
})();
