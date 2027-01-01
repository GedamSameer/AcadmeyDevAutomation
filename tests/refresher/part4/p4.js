const {login,call}=require('./h');
(async()=>{
 const A=await login('refresheradmin2@traya.health');const id='b8f5e7e9-a9e8-4293-94b4-b6e1af6ffa36';
 for(const st of ['draft','published','archived']){const r=await call('p',A,'PUT','/api/refreshers/trainings/'+id,{status:st});console.log(st,r.status,r.text.replace(/"materials".*?\]/,'').slice(0,600));}
 const r=await call('p',A,'PUT','/api/refreshers/trainings/'+id,{status:'published',notify:false});console.log(r.status,r.text.slice(0,200));
 const b=await call('p',A,'GET','/api/refreshers/trainings/'+id);console.log(JSON.stringify(b.json.training).slice(0,200),b.json.training.status);
})();
