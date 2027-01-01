const L=require('./lib2');const {body,B}=require('./g5');
const id=process.argv[2];
(async()=>{await L.init();
 let t=(await L.api('ADM','GET','/api/trainees/'+id,undefined,'g')).j.trainee;
 const F1='form_month1_v2_cert',F2='form_month2_v2_cert';
 r=await L.api('ADM','PUT','/api/trainees/'+id,{...t,completedSessionIds:[...new Set([...t.completedSessionIds,'cms-mxfniss1-t5n6m-s12'])]},'g-s12');console.log('s12',r.status);
 for(const F of [F1,F2]){r=await L.api('QA2','POST',`/api/cms/forms/${F}/submissions`,await body(F,t,'qa-meet-'+id+'-cert',0),'g-cert');console.log(F,r.status,r.text.slice(0,120));}
 t=(await L.api('ADM','GET','/api/trainees/'+id,undefined,'g')).j.trainee;console.log(JSON.stringify({c:t.certification,at:t.certifiedAt,st:t.academyStatus}));
})();
