const {L}=require('../ids');
(async()=>{await L.init();
 const Y='tr-d75e3125';
 const r=await L.api('TRN1','POST','/api/maker-checker',{type:'TRAINEE_EXIT',traineeId:Y,payload:{exitType:'BREAK',exitReason:'QA retest G4 - certified trainee exit',deactivate:false}},'RT-G4-exit-request');
 console.log('create',r.status,r.text.slice(0,500));
 const id=r.j&&(r.j.request&&r.j.request.id||r.j.id);if(!id)return;
 for(const [m,p,b] of [['POST',`/api/maker-checker/${id}/approve`,{reviewNotes:'QA retest'}],['PATCH',`/api/maker-checker/${id}`,{action:'approve',reviewNotes:'QA retest'}],['POST',`/api/maker-checker/${id}`,{action:'approve'}]]){
  const a=await L.api('ADM',m,p,b,'RT-G4-exit-approve');console.log(m,p,a.status,a.text.slice(0,300));if(a.status===200)break;}
 const t=(await L.api('ADM','GET','/api/trainees/'+Y,undefined,'rt-g')).j;const x=t.trainee||t;console.log('after',x.academyStatus,x.batchId,x.certification&&x.certification.status);
})();
