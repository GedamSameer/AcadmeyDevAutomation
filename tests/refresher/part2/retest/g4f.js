const {L}=require('../ids');
(async()=>{await L.init();
 const t=(await L.api('ADM','GET','/api/trainees/tr-d75e3125',undefined,'rt-g')).j;const x=t.trainee||t;
 console.log(JSON.stringify(x.resetArchive).slice(0,900));
 console.log('refresherCount',x.refresherCount,'tag',x.trainingTag);
})();
