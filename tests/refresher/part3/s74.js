const L=require('./lib3');const {H}=L;const B='batch-c477dd8e';(async()=>{await L.init(['ADM']);
 const u=await H.crmByName('ADM','QA P3 S1c Kabir266');let r=await H.addExisting('ADM',B,u,{confirmMove:true,resetProgress:true},'S7.4-GRAD-restart');console.log('S7.4',H.sum(r));
 const t=(await H.members(B)).find(x=>x.name.includes('Kabir266'));console.log('done',(t.completedSessionIds||[]).length,'cert',JSON.stringify(t.certification),'prev',JSON.stringify((t.previousBatches||[]).map(p=>p.batchName.slice(-4)+'/'+p.status)),'trackArchive',t.trackArchive?JSON.stringify(t.trackArchive).slice(0,200):null);
 for(const n of ['qa.refresher.bulk-mum-120','qa.refresher.bulk-mum-115']){const c=(await L.api('ADM','GET','/api/crm-users?search='+n,undefined,'S7.2-crm')).j.users[0];console.log(n,'role',c.role_name,'active',c.is_active);}
})();
