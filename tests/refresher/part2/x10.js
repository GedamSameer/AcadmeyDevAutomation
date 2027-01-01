const {L,bid,members}=require('./ids');
(async()=>{await L.init();
 const m=(await members(9311)).find(x=>x.name==='QA Test');console.log(m?JSON.stringify({id:m.id,tag:m.trainingTag,status:m.status,acct:m.academyStatus,roster:m.roster&&{is_active:m.roster.is_active,role:m.roster.role},audit:m.auditHistory}).slice(0,700):'QA Test not in 9311');
 const u=(await L.api('ADM','GET','/api/crm-users?search=qa.test.deactivated',undefined,'lookup')).j.users[0];console.log('CRM QA Test is_active',u.is_active,u.role_name,JSON.stringify(u.meta&&u.meta.training_batch));
})();
