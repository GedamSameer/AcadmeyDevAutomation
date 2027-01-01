const fs=require('fs');const {login}=require('./lib');(async()=>{const out=[];
const pw=fs.readFileSync('../../../credentials.txt','utf8').match(/tra657066fumu@partner\.traya\.health \| Password: (\S+)/)[1];
const S={TRN2:await login('refreshertrainer2@traya.health'),QA2:await login('refresherqa2@traya.health'),ONB:await login('refresheronboarding@traya.health'),TRAINEE:await login('tra657066fumu@partner.traya.health',pw)};
for(const [r,s] of Object.entries(S)){
 const a=await s.call('GET','/api/trainees/tr-b582ccea');const t=a.json?.trainee;
 const b=await s.call('GET','/api/trainees/search?q=QA%20Bulk');const res=b.json?.results||[];
 const c=await s.call('GET','/api/batches/batch-fc05e163/members');
 out.push({role:r,detail:a.status,detailEmail:!!t?.email,detailPhone:!!t?.roster?.phone_number,search:b.status,searchRows:res.length,searchWithPhone:res.filter(x=>x.phone).length,searchBatches:[...new Set(res.map(x=>x.batch))].slice(0,4),members:c.status,at:a.at});}
console.log(JSON.stringify(out,null,1));fs.writeFileSync('retest/pii-retest.json',JSON.stringify(out,null,1));})();
