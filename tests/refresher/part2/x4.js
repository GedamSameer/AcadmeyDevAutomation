const L=require('./lib2');
(async()=>{await L.init();
 let r=await L.api('TRN1','GET','/api/crm-users?q=qa.refresher.bulk-mum-142',undefined,'probe');
 console.log(Object.keys(r.j),r.j.users.length,JSON.stringify(r.j.users[0]).slice(0,900));
 for(const k of ['search','query','email','name','term']){
  const x=await L.api('TRN1','GET',`/api/crm-users?${k}=Bulk%20Mumbai%20142`,undefined,'probe');
  console.log(k,x.status,x.j&&x.j.total,x.j&&x.j.users&&x.j.users.slice(0,3).map(u=>u.first_name+'|'+u.email).join(' ; '));}
})();
