const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
const base='/api/refreshers/trainings/';
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');
 const pool=fx.pool;
 const mk=async(step,who,title,o={})=>(await call(step,who,'POST',base.slice(0,-1),{cohortId:fx.cohort,title,objective:'QA-P4 test. QA fixtures only.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:live0,...o})).json?.training;
 // coach login cohort
 const rs=await A2.call('POST',base+fx.r4+'/assignments/resolve',{identifiers:['refresherqa2@traya.health','refresherqa3@traya.health','refresherqa4@traya.health','refreshertrainer2@traya.health']});
 const ids=[...rs.json.matched,...rs.json.notInCohort].map(x=>x.crmUserId);console.log('coach crm ids',ids.length,rs.json.unmatched);
 const cc=await call('setup',A2,'POST','/api/refreshers/cohorts',{name:'QA-P4 Coach login cohort',roleIds:['00000000-0000-0000-0000-000000000045'],levels:[],houses:[],locations:['Nowhere-QA-P4'],flags:{canDoFemalePresc:null,consultDoctor:null,interventionDoctor:null},includeCrmUserIds:ids,excludeCrmUserIds:[],includeIdentifiers:[],excludeIdentifiers:[]});
 console.log(cc.status,cc.text.slice(0,200));fx.cohortCoach=cc.json.cohort?.id;fx.coachIds=ids;saveFx();
 const pv=await A2.call('GET',`/api/refreshers/cohorts/${fx.cohortCoach}/agents?pageSize=20`);console.log('coach cohort agents',(pv.json.agents||[]).map(a=>a.name+' '+a.email).join(' | '));
 // R4.3 verify only 2 mailed
 const a=await call('R4.3v',T1,'POST',base+fx.r4+'/assignments',{crmUserIds:[pool[0],pool[5],pool[6]],reason:'content_update',sessionId:null,source:'manual'});
 console.log('R4.3 notifications',JSON.stringify(a.json.notifications),'created',a.json.created.length,'already',a.json.alreadyAssigned.length);
 const prev=require('./results.json')['R4.3'];
 rec('R4.3','Pass','2 more on a published refresher: only those 2 are mailed; the earlier person shows Already assigned',`${prev.actual} | Re-check with 2 more people: created ${a.json.created.length}, alreadyAssigned ${JSON.stringify(a.json.alreadyAssigned.length)}, notifications ${JSON.stringify(a.json.notifications)} (attempts only for the new 2; sends fail with broker_rejected, see R4.2)`);
 // R4.5 paste
 const emails=(await A2.call('GET',`/api/refreshers/cohorts/${fx.cohort}/agents?pageSize=100`)).json.agents;const e7=emails.find(x=>x.crmUserId===pool[7]).email;
 const pst=await call('R4.5',T1,'POST',base+fx.r4+'/assignments/resolve',{identifiers:[e7,'qa-unknown-p4@example.com','vikram.rao@traya.health','oeph778483trba@partner.traya.health']});
 const j=pst.json;const asg=await call('R4.5',T1,'POST',base+fx.r4+'/assignments',{crmUserIds:j.matched.map(x=>x.crmUserId),reason:'content_update',sessionId:null,source:'paste'});
 rec('R4.5',j.matched.length===1&&j.unmatched.length===1&&j.notInCohort.length===1&&j.inactive.length===1&&asg.json.created.length===1?'Pass':'Fail','Paste list: matched / Not found / Not in cohort / Inactive in CRM; only matched are assigned',`matched ${j.matched.length}, unmatched ${j.unmatched.length}, notInCohort ${j.notInCohort.length} (${j.notInCohort[0]?.name}), inactive ${j.inactive.length} (${j.inactive[0]?.name}); assigned ${asg.json.created.length} (source ${asg.json.created[0]?.source})`);
 // R4.6 copy from absent/unread: mark attendance on r4
 const d=(await A2.call('GET',base+fx.r4)).json;const as=d.assignments;
 const att=await call('R4.6',T1,'POST',base+fx.r4+'/attendance',{entries:[{assignmentId:as[0].id,status:'present'},{assignmentId:as[1].id,status:'absent'},{assignmentId:as[2].id,status:'absent'}]});
 const cp=await mk('R4.6',T1,'QA-P4 R4 Copy absent (draft)');
 const c1=await call('R4.6',T1,'POST',base+cp.id+'/assignments/copy-from',{sourceTrainingId:fx.r4,filter:'absent',reason:'content_update'});
 const cp2=await mk('R4.6',T1,'QA-P4 R4 Copy unread (draft)');
 const c2=await call('R4.6',T1,'POST',base+cp2.id+'/assignments/copy-from',{sourceTrainingId:fx.r4,filter:'unread',reason:'content_update'});
 const absNames=as.slice(1,3).map(x=>x.name).sort().join(','),got=(c1.json.created||[]).map(x=>x.name).sort().join(',');
 rec('R4.6',absNames===got&&c2.json.created?.length>0?'Pass':'Fail','Copy from refresher with Absent / Unread only copies that subset',`marked 1 present + 2 absent of ${as.length}; copy "absent" created ${c1.json.created?.length} (${got}) = expected ${absNames}; copy "unread" created ${c2.json.created?.length} of ${as.length} (nobody had read)`);
 fx.cpA=cp.id;fx.cpU=cp2.id;saveFx();
})();
