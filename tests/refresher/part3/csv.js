const L=require('./lib3');(async()=>{await L.init(['ONB','ADM']);const B=process.argv[2],n=+process.argv[3],tag=process.argv[4];
 const ps=Array.from({length:n},()=>L.newPerson(tag));
 const cands=ps.map(p=>({name:p.name,email:p.emp.toLowerCase()+'trba@partner.traya.health',phone:p.phone,employeeId:p.emp,role:'Trainee',trainingRole:'trainee',gender:p.gender,dob:p.dob,versantScore:p.score,versantTin:p.tin,language:'HINDI'}));
 let r=await L.api('ONB','POST',`/api/batches/${B}/onboard-csv`,{candidates:cands,partnerCode:'TR',cityCode:'BA'},'csv-'+tag);console.log(r.status,JSON.stringify(r.j));
 for(let i=0;i<10;i++){await new Promise(s=>setTimeout(s,2500));const j=await L.api('ADM','GET','/api/onboarding/jobs/'+r.j.jobId,undefined,'csv-job');const x=j.j.job;if(x&&!/initiated|in_progress/.test(x.status)){console.log('job',x.status,'ok',x.successCount,'failed',x.failedCount);break;}}
})();
