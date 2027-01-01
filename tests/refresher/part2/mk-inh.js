const L=require('./lib2');
(async()=>{await L.init();
 const no=process.argv[2];const p=L.newPerson('INH'+no);const em=`qa.p2.inh-${no}-${Math.floor(Math.random()*1e5)}@internal.traya.health`;
 const row=[p.name,p.phone,'trainee','','HINDI',p.emp,em,p.gender,p.score,p.tin,p.dob];
 const h=L.header(no,'cms-mxfniss1-t5n6m','induction',{house:'In-house',location:'Mumbai',partnerCode:'INH',cityCode:'',partnerName:'In house'});
 let v=await L.api('ONB','POST','/api/bulk-data/validate',{rows:[row],header:h,codes:{partnerCode:'INH',cityCode:'',house:'In-house'}},'mkinh-validate');console.log('validate',JSON.stringify(v.j.issues));
 let o=await L.api('ONB','POST','/api/bulk-data/onboard',{rows:[row],header:h,allowExistingBatch:false,asJob:false},'mkinh-onboard');console.log(o.status,JSON.stringify(o.j).slice(0,400));
 const bs=(await L.api('ADM','GET','/api/batches')).j;const b=bs.find(x=>x.name.endsWith(' '+no));console.log(b&&b.id,b&&b.name,b&&b.house);
})();
