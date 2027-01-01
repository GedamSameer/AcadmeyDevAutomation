const {L,bid,members,rowFromTrainee,sheet}=require('./ids');
const sh=(r,n=600)=>r.status+' '+JSON.stringify(r.j).slice(0,n);
(async()=>{await L.init();
 const t=(await members(9315))[0];const row=rowFromTrainee(t);
 let r=await sheet('ADM',9311,[row],{},'W5-running-validate-ADM',true);console.log('ADM validate',JSON.stringify(r.j.issues));
 r=await sheet('ADM',9311,[row],{rowDecisions:{[row[1].slice(-10)]:'move'}},'W5-running-move-ADM');console.log('ADM move',sh(r));
 const m=await members(9311);console.log('9311 now:',m.map(x=>x.name+'['+x.trainingTag+']').join(', '));
 const x=m.find(x=>x.name===t.name);if(x)console.log('moved person',x.trainingTag,x.refresherCount,JSON.stringify(x.previousBatches),JSON.stringify(x.auditHistory).slice(0,500));
})();
