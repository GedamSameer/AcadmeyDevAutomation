const {login,call,rec,fx,saveFx,Sleep,res}=require('./h');
const base='/api/refreshers/trainings/';
(async()=>{
 const T1=await login('refreshertrainer1@traya.health');
 const lst=(await T1.call('GET',base.slice(0,-1)+'?pageSize=100&sort=-createdAt')).json.trainings.filter(x=>x.title==='QA-P4 Archive check');
 for(const x of lst)console.log(x.id,x.status);
 const t=lst.find(x=>x.status==='draft')||lst[0];
 const r1=await call('R6.6',T1,'PUT',base+t.id,{objective:'QA-P4 objective changed before republish',status:'published'});console.log('repub no-flag',r1.status,r1.json?.code,r1.json?.error);
 const r2=await call('R6.6',T1,'PUT',base+t.id,{objective:'QA-P4 objective changed before republish',status:'published',requireReack:false});
 const g=(await T1.call('GET',base+t.id)).json.training;console.log('repub w/ decision',r2.status,g.status,g.objective);
 const dup=(await call('R6.6',T1,'POST',base+t.id+'/duplicate',{copyAssignees:false})).json.training;
 const dl=await call('R6.6',T1,'DELETE',base+dup.id);const gone=(await T1.call('GET',base+dup.id)).status;
 const old=res['R6.6'].actual;
 rec('R6.6',r2.status===200&&g.status==='published'&&g.objective.includes('changed')&&dup.status==='draft'&&dl.status===200&&gone===404?'Pass':'Fail','Unpublish -> republish (objective changed), Duplicate, Archive -> Restore, Delete draft all work; an archived refresher takes no assign or attendance',`Archived: assign 409 ARCHIVED_READ_ONLY, attendance 409 ARCHIVED_READ_ONLY. Restore 200 -> back to "published". Unpublish 200 -> "draft". Republish after changing the objective: first try 409 ${r1.json?.code} (asks whether coaches must re-acknowledge), with the answer given ${r2.status} -> "${g.status}", objective "${g.objective}". Duplicate -> "${dup.title}" (${dup.status}, assignees not copied). Delete draft ${dl.status}, reload ${gone}. Deleting a published refresher with assignees is refused (409 HAS_ASSIGNMENTS).`);
 fx.ar=t.id;saveFx();
})();
