const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,300);const {B}=require('./s11.json');
(async()=>{await L.init(['ADM','TRN1','QA2']);
 const ms=await H.members(B);const R=ms.find(x=>x.name.includes('Rohan880')),M=ms.find(x=>x.name.includes('Mumbai 122'));
 const sub=async(t,f,pass,idx)=>{const b=await H.certBody('QA2',f,t,'qa-meet-'+t.id+'-cert',idx,B,pass);const r=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',b,'S11.3-cert-'+f+'-'+t.name.slice(-6));console.log(t.name.slice(-9),f,r.status,J(r.j&&(r.j.error||(r.j.results||(r.j.outcome&&r.j.outcome.results)))),'decided',r.j&&r.j.decided,'passed',r.j&&r.j.passed);};
 await sub(R,'form_pc_male_07_calibration',false,0);await sub(R,'form_month2_v2_cert',false,0);
 await sub(M,'form_pc_male_07_calibration',false,1);
 for(const t of await H.members(B))console.log(t.name,'cert',t.certification&&t.certification.status,'academy',t.academyStatus,'recert',J(t.recertification));
})();
