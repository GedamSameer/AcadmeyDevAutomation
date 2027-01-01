const L=require('./lib2');
(async()=>{await L.init();
const B='batch-a02a398c',P='cms-mxfniss1-t5n6m-s';
const ids=Array.from({length:11},(_,i)=>P+(i+1));
let r=await L.api('ADM','GET',`/api/trainees?batchId=${B}`,undefined,'g');const trs=r.j.trainees;
for(const tr of trs){const x=await L.api('ADM','PUT','/api/trainees/'+tr.id,{...tr,completedSessionIds:ids},'g-put');console.log(tr.id,tr.name,x.status);}
r=await L.api('ADM','GET','/api/users',undefined,'g');
const qa=r.j.filter?r.j.filter(u=>/refresherqa/.test(u.email)):r.j;console.log(JSON.stringify(qa));
r=await L.api('TRN1','GET','/api/batches/'+B,undefined,'g');const b=r.j.batch;
const un={...b.unlockedSessions};const at=new Date().toISOString();
for(let i=1;i<=12;i++)un[P+i]=un[P+i]||{by:'refreshertrainer1@traya.health',at};
r=await L.api('TRN1','PATCH','/api/batches/'+B,{unlockedSessions:un},'g-unlock');console.log('unlock',r.status,r.text.slice(0,300));
})();
