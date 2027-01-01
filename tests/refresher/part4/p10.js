const {login,call,fx}=require('./h');
const base='/api/refreshers/trainings/';
(async()=>{
 const T1=await login('refreshertrainer1@traya.health');
 const d=(await T1.call('GET',base+fx.rc)).json.training;
 const r=await T1.call('PUT',base+fx.rc,{materials:[...d.materials.map(m=>({kind:m.kind,title:m.title,url:m.url,id:m.id})),{kind:'link',title:'QA second link',url:'https://example.com/qa-p4-two'}]});
 console.log(r.status,r.text.replace(/"materials".*?\]/,'').slice(0,900));
})();
