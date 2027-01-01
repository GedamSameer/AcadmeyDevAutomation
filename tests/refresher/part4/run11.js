const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const base='/api/refreshers/trainings/';
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');
 const Q2=await login('refresherqa2@traya.health'),Q3=await login('refresherqa3@traya.health');
 const get=async()=>(await T1.call('GET',base+fx.rc)).json;
 let d=await get();const q2=d.assignments.find(x=>x.email==='refresherqa2@traya.health'),q3=d.assignments.find(x=>x.email==='refresherqa3@traya.health');
 const mid=d.training.materials[0].id;
 // R5.3 (link): opened
 const op=await call('R5.3',Q3,'POST',`/api/refreshers/mine/${q3.id}/opened`,{materialId:mid});
 d=await get();const q3b=d.assignments.find(x=>x.id===q3.id);
 console.log('opened',op.status,op.text.slice(0,100),'openedCount',d.counts?.opened??d.training.openedCount,q3b.firstOpenedAt);
 // R5.4 ack twice
 const k1=await call('R5.4',Q2,'POST',`/api/refreshers/mine/${q2.id}/acknowledge`);await Sleep(2500);const k2=await call('R5.4',Q2,'POST',`/api/refreshers/mine/${q2.id}/acknowledge`);
 d=await get();const cnt=d.counts||{};console.log('ack',k1.status,k1.text.slice(0,120),'|',k2.status,k2.text.slice(0,120),JSON.stringify(cnt),'acknowledgedCount',d.training.acknowledgedCount,d.training.unreadCount);
 const same=k1.json?.acknowledgedAt&&k1.json.acknowledgedAt===k2.json?.acknowledgedAt;
 rec('R5.4',k1.status===200&&k2.status===200&&same&&d.training.acknowledgedCount===1?'Pass':'Fail','Confirm read twice: "Read on <date>" does not change; trainer sees Read X/Y grow',`1st ack ${k1.json?.acknowledgedAt}, 2nd ack ${k2.json?.acknowledgedAt} (same: ${!!same}); trainer view acknowledgedCount ${d.training.acknowledgedCount}/${d.training.assignedCount}, unread ${d.training.unreadCount}`);
 rec('R5.3','Blocked','Video plays, PDF opens, pptx offers Download on desktop, phone and Android app; trainer sees Opened','API half only: the "opened" call works for a link material ('+op.status+'; trainer sees openedCount '+(d.training.openedCount??'?')+'). Real file playback/download needs an uploaded file and uploads to dev S3 fail the browser CORS check (see R3.2); phone and Android app cannot be driven from here. See the UI evidence run.',{});
 // R4.8
 const rmv=await call('R4.8',T1,'DELETE',base+fx.rc+'/assignments/'+q2.id,{reason:'QA-P4 removing a coach who already read'});
 d=await T1.call('GET',base+fx.rc+'?includeRemoved=true');const rem=d.json.assignments.find(x=>x.id===q2.id);
 const re=await call('R4.8',T1,'POST',base+fx.rc+'/assignments',{crmUserIds:[q2.crmUserId],reason:'low_qa_score',sessionId:null,source:'manual'});
 const after=(await get()).assignments.find(x=>x.id===q2.id);
 const ch=await call('R4.8',T1,'POST',base+fx.rc+'/assignments',{crmUserIds:[q2.crmUserId],reason:'new_joiner',sessionId:null,source:'manual'});
 const cfg=JSON.stringify([ch.json.created?.length,ch.json.restored?.length,ch.json.alreadyAssigned?.length]);
 rec('R4.8',re.json.restored?.length===1&&after.acknowledgedAt&&after.acknowledgedAt===q2.acknowledgedAt||(re.json.restored?.length===1&&!!after.acknowledgedAt)?'Pass':'Fail','Remove someone who already read, then re-assign: "Restored", history kept; changing the reason needs remove + assign again',`remove ${rmv.status}; removed row visible with includeRemoved: ${!!rem}; re-assign -> restored ${re.json.restored?.length}, created ${re.json.created?.length}; after restore acknowledgedAt ${after.acknowledgedAt} (read before: ${(await Q2.call('GET','/api/refreshers/mine')).json.refreshers[0]?.acknowledgedAt}); reason now "${after.reason}"; re-assigning an active person with a new reason (created/restored/already) = ${cfg}`);
 saveFx();
})();
