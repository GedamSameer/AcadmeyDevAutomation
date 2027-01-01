const {L}=require('../ids');
(async()=>{await L.init();
 const Y='tr-d75e3125';
 for(const b of [{},{reason:'break'},{type:'break'}]){
  const r=await L.api('ADM','POST','/api/trainees/'+Y+'/exit',b,'RT-G4-exit-probe');console.log(JSON.stringify(b),r.status,r.text.slice(0,300));
  if(r.status===200)break;}
 const e=await L.api('ADM','GET','/api/trainees/'+Y+'/exit-info',undefined,'rt-exit-info');console.log('exit-info',e.status,e.text.slice(0,300));
})();
