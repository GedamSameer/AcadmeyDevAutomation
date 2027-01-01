const L=require('./lib3');(async()=>{await L.init(['ADM']);
 for(const e of ['refresherqa4@traya.health','refresherqa2@traya.health']){const u=await L.H.crmId('ADM',e);console.log(e,u&&u.id,u&&u.email,u&&u.role_name);}
 const q=await L.api('ADM','GET','/api/crm/qa-evaluators?roles=00000000-0000-0000-0000-000000000019&status=active&limit=100');console.log(q.j.users.length,q.j.users.filter(x=>/refresher/.test(x.email)).map(x=>x.email+' '+x.id));
})();
