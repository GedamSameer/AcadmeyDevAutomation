const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM','QA2']);
 const ms=await H.members('batch-3e1d9e28');const t=ms.find(x=>x.name.includes('Yash942'));console.log(t.id);
 const b=await H.batch('batch-3e1d9e28');console.log('cert slots',b.qaAssignments.certificate.slots.map(s=>s.traineeName+' '+s.meetingId+' '+s.startTime));
 const mid='qa-meet-'+t.id+'-cert';
 let r=await L.api('QA2','GET','/api/meetings/'+mid+'/token',undefined,'S4.10-token');console.log('token',r.status,r.text.slice(0,300));
 r=await L.api('ADM','GET','/api/meetings/'+mid,undefined,'S4.10-meeting');console.log('meeting',r.status,r.text.slice(0,300));
 r=await L.api('ADM','GET','/api/meetings?mine=true',undefined,'x');
 // form result of old cert must not count: submit one pass, check status
 const f='form_month1_v2_cert';const body=await H.certBody('QA2',f,t,mid,0,'batch-3e1d9e28',true);console.log('offline form check');
})();
