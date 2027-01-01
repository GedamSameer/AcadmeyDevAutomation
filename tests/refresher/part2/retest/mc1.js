const {L}=require('../ids');
(async()=>{await L.init();
 const r=await L.api('ADM','GET','/api/maker-checker',undefined,'rt-mc');console.log(JSON.stringify(r.j.requests.slice(0,2),null,1).slice(0,1800));
 for(const [m,p] of [['OPTIONS','/api/maker-checker'],['OPTIONS','/api/maker-checker/mc_exit_001']]){const x=await L.S.ADM.call(m,p);console.log(m,p,x.status,x.text.slice(0,100));}
})();
