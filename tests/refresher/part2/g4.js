const L=require('./lib2');
const FORM='form_month1_v2_cert',B='batch-a02a398c';
async function body(tr,mid,idx,pass=true){
 const f=(await L.api('QA2','GET','/api/cms/forms/'+FORM,undefined,'g')).j.form;const a={};let pts=0,tot=0;
 for(const s of f.sections)for(const q of s.questions){if(q.status&&q.status!=='active')continue;
  if(q.type==='single_choice'){const v=pass?'Pass':(q.critical?'Fail':'Pass');a[q.id]=v;tot+=q.points||0;if(v==='Pass')pts+=q.points||0;}
  else if(q.type==='paragraph'||q.type==='text')a[q.id]='QA P2 GRAD fixture';else if(q.options)a[q.id]=q.type==='multi_choice'||q.type==='checkbox'?[q.options[0]]:q.options[0];}
 a._slotIndex=idx;
 return {formId:FORM,meetingId:mid,traineeId:tr.id,traineeName:tr.name,batchId:B,slotIndex:idx,answers:a,score:pass?tot:0,totalPossible:tot,passed:pass};}
module.exports={body,FORM,B};
if(require.main===module)(async()=>{await L.init();
 const trs=(await L.api('ADM','GET','/api/trainees?batchId='+B,undefined,'g')).j.trainees;
 const tr=trs[0];const b=await body(tr,'qa-meet-'+tr.id+'-cert',0);console.log(b.score,b.totalPossible);
 const r=await L.api('QA2','POST','/api/cms/forms/'+FORM+'/submissions',b,'g-cert1');console.log(r.status,r.text.slice(0,600));
})();
