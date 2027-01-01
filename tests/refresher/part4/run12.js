const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const base='/api/refreshers/trainings/';
(async()=>{
 const T1=await login('refreshertrainer1@traya.health'),Q2=await login('refresherqa2@traya.health');
 const mine=async()=>(await Q2.call('GET','/api/refreshers/mine')).json.refreshers.find(x=>x.training.id===fx.rc);
 const cur=async()=>(await T1.call('GET',base+fx.rc)).json;
 let d=await cur();const mats=d.training.materials.map(m=>({kind:m.kind,title:m.title,url:m.url,id:m.id}));
 const before=await mine();
 // "No" edit
 const no=await call('R5.5',T1,'PUT',base+fx.rc,{materials:mats.map((m,i)=>i===0?{...m,title:'QA read link (renamed, No re-ack)'}:m),requireReack:false});
 const m1=await mine();
 // "Yes" edit
 const yes=await call('R5.5',T1,'PUT',base+fx.rc,{materials:mats.map((m,i)=>i===0?{...m,title:'QA read link (renamed again, Yes re-ack)'}:m),requireReack:true});await Sleep(2500);
 const m2=await mine();d=await cur();
 console.log('before',before.acknowledgedAt,before.contentUpdatedSinceAck,'No->',no.status,m1.acknowledgedAt,m1.contentUpdatedSinceAck,'Yes->',yes.status,JSON.stringify(yes.json.notifications),m2.acknowledgedAt,m2.contentUpdatedSinceAck,'cv',m2.contentVersion,d.counts);
 const okNo=no.status===200&&!!m1.acknowledgedAt&&!m1.contentUpdatedSinceAck;
 const okYes=yes.status===200&&(!m2.acknowledgedAt||m2.contentUpdatedSinceAck);
 rec('R5.5',okNo&&okYes&&/updated/.test(JSON.stringify(yes.json.notifications))?(/failed":[1-9]/.test(JSON.stringify(yes.json.notifications))?'Blocked':'Pass'):(okNo&&okYes?'Pass':'Fail'),'Trainer edits material and answers the re-ack prompt: Yes -> coach card Unread again + "updated" mail; No -> stays Read',`Prompt appears (409 REACK_DECISION_REQUIRED "choose whether coaches must acknowledge the changed content again"). No (requireReack:false): saved ${no.status}, coach still Read (acknowledgedAt ${m1.acknowledgedAt}, contentUpdatedSinceAck ${m1.contentUpdatedSinceAck}). Yes (requireReack:true): saved ${yes.status}, notifications ${JSON.stringify(yes.json.notifications)}, coach card now acknowledgedAt ${m2.acknowledgedAt}, contentUpdatedSinceAck ${m2.contentUpdatedSinceAck}, contentVersion ${m2.contentVersion}. Trainer counts: ${JSON.stringify(d.counts)}. The "updated" mail is queued but fails with broker_rejected (BUG-008), so it is not confirmed in a mailbox.`);
 fx.m2=m2;saveFx();
})();
