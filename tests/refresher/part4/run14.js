const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const base='/api/refreshers/trainings/';
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health'),Q3=await login('refresherqa3@traya.health'),Q4=await login('refresherqa2@traya.health');
 // R5.6 archive
 const t=(await call('R5.6',T1,'POST',base.slice(0,-1),{cohortId:fx.cohortCoach,title:'QA-P4 Archive check',objective:'QA-P4 R5.6/R6.6. QA fixtures only.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4-arch'}],live:live0})).json.training;fx.ar=t.id;
 await call('R5.6',T1,'PUT',base+t.id,{status:'published'});
 await call('R5.6',T1,'POST',base+t.id+'/assignments',{crmUserIds:fx.coachIds.slice(0,2),reason:'content_update',sessionId:null,source:'manual'});
 const asg=(await T1.call('GET',base+t.id)).json.assignments;
 const mineHas=async(Q,inc)=>((await Q.call('GET','/api/refreshers/mine'+(inc?'?include=archived':''))).json.refreshers||[]).some(x=>x.training.id===t.id);
 const mine=await Promise.all([Q3,Q4].map(Q=>mineHas(Q)));
 const ack=await call('R5.6',Q3,'POST',`/api/refreshers/mine/${asg.find(x=>x.email==='refresherqa3@traya.health').id}/acknowledge`);
 const ar=await call('R5.6',T1,'PUT',base+t.id,{status:'archived'});
 const after=[await mineHas(Q3),await mineHas(Q4)],inc=[await mineHas(Q3,true),await mineHas(Q4,true)];
 const completed=(await Q3.call('GET','/api/refreshers/mine?include=archived')).json.refreshers.find(x=>x.training.id===t.id);
 rec('R5.6',ar.status===200&&after.every(x=>!x)&&inc.every(x=>x)?'Pass':'Fail','Archive: gone from the coach\'s active list, still visible under Completed',`before archive both coaches see it: ${mine}; archive ${ar.status}; /mine now: ${after} (hidden); /mine?include=archived: ${inc}; status in archived view: ${completed?.training.status}, read kept: ${!!completed?.acknowledgedAt}`);
 // R6.6 archived: no assign / attendance
 const aa=await call('R6.6',T1,'POST',base+t.id+'/assignments',{crmUserIds:[fx.coachIds[3]],reason:'content_update',sessionId:null,source:'manual'});
 const at=await call('R6.6',T1,'POST',base+t.id+'/attendance',{entries:[{assignmentId:asg[0].id,status:'present'}]});
 const ack2=await call('R6.6',Q4,'POST',`/api/refreshers/mine/${asg.find(x=>x.email==='refresherqa2@traya.health').id}/acknowledge`);
 // restore
 const rs=await call('R6.6',T1,'POST',base+t.id+'/restore',{});const st=(await T1.call('GET',base+t.id)).json.training.status;
 // unpublish -> republish with new objective
 const up=await call('R6.6',T1,'PUT',base+t.id,{status:'draft'});const stU=up.json.training?.status;
 const rp=await call('R6.6',T1,'PUT',base+t.id,{objective:'QA-P4 objective changed before republish',status:'published'});
 const g=(await T1.call('GET',base+t.id)).json.training;
 // duplicate
 const du=await call('R6.6',T1,'POST',base+t.id+'/duplicate',{copyAssignees:false});const dup=du.json.training;
 // delete draft
 const dl=await call('R6.6',T1,'DELETE',base+dup?.id);const gone=(await T1.call('GET',base+dup?.id)).status;
 // delete published (should be refused)
 const dp=await call('R6.6',T1,'DELETE',base+t.id);
 console.log('arch assign',aa.status,aa.json?.code,'att',at.status,at.json?.code,'ack',ack2.status,ack2.json?.code,'restore',rs.status,st,'unpub',up.status,stU,'repub',rp.status,g.status,g.objective,'dup',du.status,dup?.title,dup?.status,'del',dl.status,gone,'delpub',dp.status,dp.json?.code);
 const ok=[aa,at].every(r=>r.status>=400)&&rs.status===200&&st==='published'||st==='draft';
 rec('R6.6',[aa,at].every(r=>r.status>=400)&&rs.status===200&&stU==='draft'&&g.status==='published'&&g.objective.includes('changed')&&dup?.status==='draft'&&dl.status===200&&gone===404?'Pass':'Fail','Unpublish -> republish (objective changed), Duplicate, Archive -> Restore, Delete draft all work; an archived refresher accepts no assign or attendance',`archived: assign ${aa.status} ${aa.json?.code||aa.json?.error||''}, attendance ${at.status} ${at.json?.code||''}, coach confirm-read ${ack2.status} ${ack2.json?.code||''}; restore ${rs.status} -> status "${st}"; unpublish ${up.status} -> "${stU}"; republish with new objective ${rp.status} -> "${g.status}", objective "${g.objective}"; duplicate ${du.status} -> "${dup?.title}" (${dup?.status}); delete draft ${dl.status}, reload ${gone}; delete a published one ${dp.status} ${dp.json?.code||''}`);
 saveFx();
})();
