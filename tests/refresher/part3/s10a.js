const L=require('./lib3');const {H}=L;const X1='tr-ba7c7144';const B10='batch-0de53d05';
const show=(l,r)=>console.log(l,r.status,JSON.stringify(r.j!==null?r.j:r.text).slice(0,420));
(async()=>{await L.init(['ADM','ADM1','TRN1','TRN2','ONB','QA3']);
 let r=await L.api('TRN1','POST','/api/maker-checker',{type:'TRAINEE_EXIT',traineeId:X1,payload:{exitType:'BREAK',exitReason:'QA P3 S10 break test',deactivate:false}},'S10.1-raise-break');show('S10.1 raise',r);const mc=r.j&&(r.j.request||r.j);
 r=await L.api('TRN1','POST','/api/trainees/'+X1+'/exit',{exitType:'BREAK',exitReason:'direct',type:'BREAK'},'S10.1-direct-exit');show('S10.1 direct exit',r);
 const t=(await L.api('ADM','GET','/api/trainees/'+X1)).j.trainee;console.log('  on hold?','isFrozen',t.isFrozen,'freezeReason',t.freezeReason,'academyStatus',t.academyStatus,'status',t.status);
 const m=(await H.members(B10)).find(x=>x.id===X1);console.log('  member row isFrozen',m.isFrozen,m.freezeReason,'pendingExit',JSON.stringify(m.pendingExit||m.exitRequest||null));
 // S10.2 submit cert on hold trainee as QA3
 const f='form_month2_v2_cert';const body=await H.certBody('QA3',f,t,'qa-meet-'+X1+'-cert',0,B10,true);r=await L.api('QA3','POST','/api/cms/forms/'+f+'/submissions',body,'S10.2-cert-on-hold');show('S10.2 cert submit on hold',r);
 // buddy up submit on hold (form id?) skip: try same endpoint with buddy meeting
 // S8.5 cross-track move on hold
 r=await L.api('ADM','POST',`/api/trainees/${X1}/move-batch`,{toBatchId:'batch-3b07d5c3',force:false,resetProgress:false,confirmMove:true},'S8.5-cross-track-on-hold');show('S8.5 cross-track move',r);
 r=await L.api('ADM','POST',`/api/trainees/${X1}/move-batch`,{toBatchId:'batch-0de53d05',force:false,resetProgress:false},'S8.5-sametrack-self');
 // S1.12 activate on-hold
 r=await L.api('ADM','POST',`/api/trainees/${X1}/activate-crm`,{},'S1.12-on-hold');show('S1.12 on-hold activate',r);
 console.log('MC id',JSON.stringify(mc).slice(0,300));
 require('fs').writeFileSync('s10-mc.json',JSON.stringify(mc));
})();
