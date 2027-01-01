const {L,bid,members,rowFromTrainee,sheet}=require('./ids');
const sh=(r,n=700)=>r.status+' '+JSON.stringify(r.j).slice(0,n);
(async()=>{await L.init();
 const m15=await members(9315);const t=m15[0];console.log('9315 member',t.name,t.phone,JSON.stringify(t.roster&&t.roster.empCode));
 const row=rowFromTrainee(t);
 let r=await sheet('ONB',9311,[row],{},'W5-running-validate',true);console.log('validate',sh(r,1200));
 r=await sheet('ONB',9311,[row],{},'W5-running-nodecision');console.log('onboard no decision',sh(r));
 for(const d of ['skip','move']){r=await sheet('ONB',9311,[row],{rowDecisions:{1:d}},'W5-running-'+d+'-ONB');console.log('ONB decision',d,sh(r));}
})();
