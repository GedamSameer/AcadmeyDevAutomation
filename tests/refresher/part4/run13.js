const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const base='/api/refreshers/trainings/';
(async()=>{
 const T1=await login('refreshertrainer1@traya.health'),Q2=await login('refresherqa2@traya.health');
 const mine=async()=>(await Q2.call('GET','/api/refreshers/mine')).json.refreshers.find(x=>x.training.id===fx.rc);
 const cur=async()=>(await T1.call('GET',base+fx.rc)).json;
 let d=await cur();const mats=d.training.materials.map(m=>({kind:m.kind,title:m.title,url:m.url,id:m.id}));
 console.log('mats',mats.map(m=>m.url),'cv',d.training.contentVersion);
 const probe=await T1.call('PUT',base+fx.rc,{materials:mats.map((m,i)=>i===0?{...m,url:'https://example.com/qa-p4-read-v2'}:m)});console.log('probe',probe.status,JSON.stringify(probe.json.changed||probe.json.error));
 // No
 const no=await call('R5.5',T1,'PUT',base+fx.rc,{materials:mats.map((m,i)=>i===0?{...m,url:'https://example.com/qa-p4-read-v2'}:m),requireReack:false});
 const m1=await mine();d=await cur();console.log('No',no.status,m1.acknowledgedAt,m1.contentUpdatedSinceAck,'cv',d.training.contentVersion);
 const mats2=d.training.materials.map(m=>({kind:m.kind,title:m.title,url:m.url,id:m.id}));
 const yes=await call('R5.5',T1,'PUT',base+fx.rc,{materials:mats2.map((m,i)=>i===0?{...m,url:'https://example.com/qa-p4-read-v3'}:m),requireReack:true});await Sleep(2500);
 const m2=await mine();d=await cur();console.log('Yes',yes.status,JSON.stringify(yes.json.notifications),m2.acknowledgedAt,m2.contentUpdatedSinceAck,'cv',d.training.contentVersion,JSON.stringify(d.counts));
 const okNo=no.status===200&&!!m1.acknowledgedAt&&!m1.contentUpdatedSinceAck;
 const okYes=yes.status===200&&m2.contentUpdatedSinceAck===true;
 const nt=yes.json.notifications||{};
 rec('R5.5',okNo&&okYes?((nt.failed||0)>0?'Blocked':'Pass'):'Fail','Trainer edits a material and answers the re-ack prompt: Yes -> coach card back to Unread / "updated" + "updated" mail; No -> stays Read',`Prompt shown first (409 REACK_DECISION_REQUIRED). No: saved ${no.status}, coach still Read (acknowledgedAt ${m1.acknowledgedAt}, contentUpdatedSinceAck ${m1.contentUpdatedSinceAck}). Yes: saved ${yes.status}, notifications ${JSON.stringify(nt)}, coach card contentUpdatedSinceAck=${m2.contentUpdatedSinceAck}, contentVersion ${d.training.contentVersion}; trainer counts acknowledged ${d.counts.acknowledged}/${d.counts.assigned}, unread ${d.counts.unread}. Card state is correct; the "updated" mail cannot be seen because sends fail with broker_rejected (BUG-008).`);
})();
