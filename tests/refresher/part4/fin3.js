const {login,call,rec,res,fx}=require("./h");
(async()=>{
 const T1=await login("refreshertrainer1@traya.health");
 const d=(await T1.call("GET","/api/refreshers/trainings/"+fx.rc)).json;const q2=d.assignments.find(x=>x.email==="refresherqa2@traya.health");
 const r=await call("R4.8",T1,"POST","/api/refreshers/trainings/"+fx.rc+"/assignments",{crmUserIds:[q2.crmUserId],reason:"content_update",sessionId:null,source:"manual"});
 const d2=(await T1.call("GET","/api/refreshers/trainings/"+fx.rc)).json;const q2b=d2.assignments.find(x=>x.id===q2.id);
 console.log(r.status,Object.keys(r.json),JSON.stringify(r.json.alreadyAssigned),q2.reason,"->",q2b.reason);
 const o=res["R4.8"];
 rec("R4.8",o.verdict,o.expected,o.actual.replace(/\. The reason on the row changed.*$/,"")+`. Re-assigning someone who is already active with a different reason: ${r.status}, alreadyAssigned ${r.json.alreadyAssigned?.length}, created ${r.json.created?.length}; the reason stays "${q2b.reason}" (was "${q2.reason}"), so a reason change needs remove + assign again, as the plan says.`);
})();
