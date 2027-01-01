const L=require('./lib2');
(async()=>{await L.init();
const B='batch-a02a398c';
let r=await L.api('TRN1','POST',`/api/batches/${B}/start`,{},'g-start');console.log(r.status,r.text.slice(0,300));
r=await L.api('ADM','GET',`/api/batches/${B}`,undefined,'g');console.log(JSON.stringify(r.j).slice(0,2500));
r=await L.api('ADM','GET',`/api/trainees?batchId=${B}`,undefined,'g');console.log(JSON.stringify(r.j).slice(0,3000));
})();
