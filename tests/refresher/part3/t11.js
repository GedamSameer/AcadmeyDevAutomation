const L=require('./lib3');(async()=>{await L.init(['ADM']);console.log(JSON.stringify(await L.H.makeCertified('tr-2bb6f55a','S1.11-grad')));
 const t=(await L.api('ADM','GET','/api/trainees/tr-2bb6f55a')).j.trainee;console.log(t.certifiedAt,t.academyStatus,t.certification&&t.certification.status);})();
