const {login,call,fx}=require('./h');
const base='/api/refreshers/trainings/';
(async()=>{
 const T1=await login('refreshertrainer1@traya.health');
 const d=(await T1.call('GET',base+fx.rc)).json.training;
 const mats=[...d.materials.map(m=>({kind:m.kind,title:m.title,url:m.url,id:m.id})),{kind:'link',title:'QA second link',url:'https://example.com/qa-p4-two'}];
 for(const k of ['reack','requireReack','reackRequired','requireReAck','reAck','requireAck','acknowledgeAgain','reAckRequired']){
  const r=await T1.call('PUT',base+fx.rc,{materials:mats,[k]:false});console.log(k,r.status,r.status===200?'OK':r.json?.code);if(r.status===200){console.log('works with key',k);break;}}
})();
