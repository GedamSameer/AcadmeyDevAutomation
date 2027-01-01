const L=require('./lib3');
const sh=o=>JSON.stringify(o).slice(0,700);
(async()=>{await L.init(['ADM','TRN1','ONB']);
 // S1.1 empty batch from master sheet
 let h=L.header(9401,L.TRACK,'induction');
 let r=await L.api('ONB','POST','/api/bulk-data/validate',{rows:[],header:h,codes:{partnerCode:'TR',cityCode:'BA',house:'Outsource'}},'S1.1-validate-0rows');console.log('S1.1 validate',r.status,sh(r.j));
 r=await L.api('ONB','POST','/api/bulk-data/onboard',{rows:[],header:h,allowExistingBatch:false,asJob:false},'S1.1-onboard-0rows');console.log('S1.1 onboard',r.status,sh(r.j));
 // create 9401 with 2 people (form-equivalent)
 const ps=[L.newPerson('S1'),L.newPerson('S1')];const rows=ps.map(L.rowOf);
 r=await L.api('ONB','POST','/api/bulk-data/onboard',{rows,header:h,allowExistingBatch:false,asJob:false},'S1.3-sheet2');console.log('S1.3 sheet2',r.status,sh(r.j));
 const bs=(await L.api('ADM','GET','/api/batches')).j;const b=bs.find(x=>/ 9401$/.test(x.name));console.log('batch',b&&b.id,b&&b.name,b&&b.traineeIds.length,b.type);
})();
