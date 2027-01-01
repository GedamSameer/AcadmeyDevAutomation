const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM','QA3']);
 const B='batch-0de53d05';const t=(await H.members(B))[0];const f='form_pc_male_07_calibration';
 const body=await H.certBody('QA3',f,t,'qa-meet-'+t.id+'-cert',0,B,false);const r=await L.api('QA3','POST','/api/cms/forms/'+f+'/submissions',body,'S1.10-off-fail-'+f);console.log(f,r.status,r.text.slice(0,400));
 const t2=(await H.members(B))[0];console.log('cert',t2.certification.status,'recert',JSON.stringify(t2.recertification));
})();
