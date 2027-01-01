// node mkb.js <batchNo> <type> <n> <trackId> <group> [tag]
const L=require('./lib3');
(async()=>{await L.init(['ONB','ADM']);
 const [no,type,n,track,group,tag]=[process.argv[2],process.argv[3]||'induction',+process.argv[4]||2,process.argv[5]||L.TRACK,process.argv[6]||'Online / Probeg',process.argv[7]||'B'+process.argv[2]];
 const ps=Array.from({length:n},()=>L.newPerson(tag));
 const rows=ps.map(L.rowOf);const h=L.header(no,track,type,{group});
 let v=await L.api('ONB','POST','/api/bulk-data/validate',{rows,header:h,codes:{partnerCode:'TR',cityCode:'BA',house:'Outsource'}},'mk-validate-'+no);
 console.log('validate',v.status,JSON.stringify(v.j&&v.j.issues).slice(0,300));
 let o=await L.api('ONB','POST','/api/bulk-data/onboard',{rows,header:h,allowExistingBatch:false,asJob:false},'mk-onboard-'+no);
 console.log('onboard',o.status,JSON.stringify(o.j&&o.j.summary),JSON.stringify(o.j).slice(0,200));
 const bs=(await L.api('ADM','GET','/api/batches')).j;const b=bs.find(x=>new RegExp(' '+no+'$').test(x.name));console.log('BATCH',b&&b.id,b&&b.name,b&&b.trackId);
})();
