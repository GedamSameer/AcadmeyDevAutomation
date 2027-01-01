const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,420);const {B}=require('./s11.json');
const state=async()=>{for(const t of await H.members(B))console.log('  ',t.name.slice(-9),'academy',t.academyStatus,'cert',t.certification&&t.certification.status,'recert',J(t.recertification));};
(async()=>{await L.init(['ADM','TRN1','QA2']);
 const ms=await H.members(B);const round=+process.argv[2]||1;
 for(const t of ms){const rc=t.recertification;if(!rc||!rc.roundForms)continue;
  for(const f of rc.roundForms){const body=await H.certBody('QA2',f,t,`qa-meet-${t.id}-recert${round}`,t===ms[0]?0:1,B,false);body.recertRound=round;
   const r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',body,`S11.3-recert${round}-${f}`);console.log(t.name.slice(-9),f,r.status,J(r.j&&(r.j.error||r.j.outcome&&{r:r.j.outcome.results,d:r.j.outcome.decided,rc:r.j.outcome.recertification}||r.j.results)));}}
 await state();
})();
