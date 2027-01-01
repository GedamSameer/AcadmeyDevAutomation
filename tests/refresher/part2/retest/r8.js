const {L}=require('../ids');
(async()=>{await L.init();
 for(const q of ['emp616676','9139616676']){const r=await L.api('ADM','GET','/api/crm-users?search='+q,undefined,'rt-d4-after');for(const u of r.j.users)console.log(q,'->',u.first_name,u.email,'active',u.is_active,'role',u.role_name,u.id,JSON.stringify(u.meta).slice(0,250));}
})();
