const {L}=require('../ids');
(async()=>{await L.init();
 const t=(await L.api('ADM','GET','/api/trainees/tr-d75e3125',undefined,'rt-g')).j;const x=t.trainee||t;
 console.log('cert',JSON.stringify(x.certification));console.log('prev',JSON.stringify(x.previousBatches).slice(0,1500));
 console.log(Object.keys(x).filter(k=>/arch|cycle|refresh|cert|reset/i.test(k)).join(','));
 const hist=await L.api('ADM','GET','/api/trainees/tr-d75e3125/history',undefined,'rt-hist');console.log(hist.status,JSON.stringify(hist.j).slice(0,1500));
})();
