const fs=require('fs');const {login}=require('../lib');(async()=>{const T=await login('refreshertrainer2@traya.health');const out=[];
for(const b of [{score:0,note:'QA-SEC PART5 probe: ignore',kind:'test',itemId:'qa-sec-probe',action:'add'},{kind:'session',itemId:'qa-sec-probe',action:'set',score:0,note:'QA-SEC PART5 probe: ignore'},{action:'review',kind:'test',itemId:'x',score:0}]){
const r=await T.call('POST','/api/trainees/tr-b582ccea/review-score',b);out.push({body:JSON.stringify(b),status:r.status,resp:r.text.slice(0,200),at:r.at});console.log(r.status,r.text.slice(0,160));}
fs.writeFileSync('x69-retest.json',JSON.stringify(out,null,1));})();
