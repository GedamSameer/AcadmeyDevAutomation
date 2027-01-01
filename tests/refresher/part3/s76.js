const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM','TRN1','ONB','TRN2']);
 const bs=await H.batchList();for(const n of [9315,9316,9317]){const b=bs.find(x=>x.name.endsWith(' '+n));console.log(n,b.id,b.startedAt);}
 const id=bs.find(x=>x.name.endsWith(' 9315')).id;
 const u=await H.crmByName('ADM','QA Bulk Mumbai 121');
 for(const who of ['TRN1','ONB']){const r=await H.addExisting(who,id,u,{},'S7.6-'+who);console.log(who,H.sum(r));}
 let r=await H.addExisting('ADM',id,u,{},'S7.6-ADM');console.log('ADM',H.sum(r));
 if(r.j&&r.j.confirmable){r=await H.addExisting('ADM',id,u,{confirmMove:true},'S7.6-ADM-confirm');console.log('ADM+confirm',H.sum(r));}
})();
