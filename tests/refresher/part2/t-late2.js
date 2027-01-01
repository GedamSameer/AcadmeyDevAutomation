const {L,bid,TRACK,crm,addExisting,members}=require('./ids');
(async()=>{await L.init();
 const u=await crm('TRN1','QA Bulk Mumbai 101');
 let r=await L.api('ADM','GET','/api/trainees/search?q='+encodeURIComponent('QA Bulk Mumbai 101'),undefined,'orphan-check');console.log('trainee rows for 101 before confirm:',JSON.stringify(r.j.results));
 r=await addExisting('ADM',9316,u,{lateJoinOverride:true},'2.2-addExisting-ADM-override');console.log('2.2 adm override',r.status,JSON.stringify(r.j).slice(0,400));
 const m=(await members(9316)).find(x=>/101$/.test(x.name));
 console.log('member',m&&m.name,m&&m.trainingTag,JSON.stringify(m&&m.auditHistory).slice(0,900));
 r=await L.api('ADM','GET','/api/trainees/search?q='+encodeURIComponent('QA Bulk Mumbai 101'),undefined,'orphan-check2');console.log('after:',JSON.stringify(r.j.results));
})();
