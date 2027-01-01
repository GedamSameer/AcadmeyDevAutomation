const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM','TRN1','QA2','QA3','QA3']);
 const B='batch-698e4065';const trs=await H.members(B);console.log('members',trs.length);
 const q4=await H.crmId('ADM','refresherqa3@traya.health'),q2=await H.crmId('ADM','refresherqa2@traya.health');
 const date='2026-12-17';
 const qa4={id:q4.id,name:'Refresher QA3',email:q4.email},qa2={id:q2.id,name:'Refresher QA2',email:q2.email};
 const bu=await H.assign(B,'buddy_up',qa4,trs.slice(0,8),date);const ce=await H.assign(B,'certificate',qa2,trs.slice(0,8),date);
 console.log(JSON.stringify(await H.applyAssign(B,[bu,ce],trs)));
 for(const [k,s] of [['QA3',L.S.QA3],['QA2',L.S.QA2]]){const m=await L.api(k,'GET','/api/meetings?mine=true',undefined,'S1.9-meetings-'+k);const ms=(m.j.meetings||[]).filter(x=>(x.batchId||'')===B);console.log(k,'meetings',ms.length,JSON.stringify(ms[0]).slice(0,600));}
})();
