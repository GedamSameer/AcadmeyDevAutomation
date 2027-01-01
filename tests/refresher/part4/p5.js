const {login}=require('./lib');
(async()=>{
 const A1=await login('refresheradmin1@traya.health');
 console.log(Object.keys(A1.jar));
 let r=await A1.call('POST','/api/auth/active-role',{role:'academy_admin'});console.log(r.status,r.text);
 r=await A1.call('POST','/api/auth/active-role',{role:'academy_admin'},{origin:'https://traya-academy.dev.hav-g.in',referer:'https://traya-academy.dev.hav-g.in/'});console.log(r.status,r.text);
 r=await A1.call('POST','/api/auth/switch-role',{role:'academy_admin'});console.log(r.status,r.text.slice(0,200));
})();
