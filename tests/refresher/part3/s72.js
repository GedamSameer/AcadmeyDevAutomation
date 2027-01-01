const L=require('./lib3');const {H}=L;const B='batch-c477dd8e';(async()=>{await L.init(['ADM']);
 for(const [n,tag] of [['QA Bulk Mumbai 115','S7.2-PIP'],['QA P3 S1c Meera267','S7.2-GRAD'],['QA Bulk Mumbai 120','S7.2-LIVE']]){const u=await H.crmByName('ADM',n);let r=await H.addExisting('ADM',B,u,{},tag);console.log(tag,H.sum(r));
  if(r.j&&r.j.confirmable){r=await H.addExisting('ADM',B,u,{confirmMove:true},tag+'-confirm');console.log(tag,'confirm',H.sum(r));}}
 const ms=await H.members(B);for(const t of ms)console.log(t.name.padEnd(28),t.trainingTag,'done',(t.completedSessionIds||[]).length,'cert',t.certification&&t.certification.status);
})();
