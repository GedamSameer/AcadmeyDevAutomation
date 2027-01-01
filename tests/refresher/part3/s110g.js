const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM','QA3']);
 const B='batch-0de53d05';const trs=await H.members(B);const t=trs[0];console.log(t.name,t.id);
 const b=await H.batch(B);console.log('cert slots',b.qaAssignments&&b.qaAssignments.certificate&&b.qaAssignments.certificate.slots.map(s=>s.meetingId+' '+s.startTime));
 const F=['form_month1_v2_cert','form_month2_v2_cert','form_month3_v2_cert'];
 for(const f of F.slice(0,2)){const body=await H.certBody('QA3',f,t,'qa-meet-'+t.id+'-cert',0,B,false);const r=await L.api('QA3','POST','/api/cms/forms/'+f+'/submissions',body,'S1.10-off-fail-'+f);console.log(f,r.status,r.text.slice(0,160));}
 const t2=(await H.members(B))[0];console.log('cert',JSON.stringify(t2.certification).slice(0,300),'recert',JSON.stringify(t2.recertification));
})();
