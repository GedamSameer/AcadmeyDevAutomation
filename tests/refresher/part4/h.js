const fs=require('fs');const {login}=require('./lib');
const R='results.json';let res=fs.existsSync(R)?JSON.parse(fs.readFileSync(R,'utf8')):{};
const F='fx.json';let fx=fs.existsSync(F)?JSON.parse(fs.readFileSync(F,'utf8')):{};
const saveFx=()=>fs.writeFileSync(F,JSON.stringify(fx,null,1));
const log={}; // step -> [calls]
async function call(step,s,method,p,body,note){const r=await s.call(method,p,body);
  (log[step]=log[step]||[]).push({who:s.email,method,path:p,body:body===undefined?null:JSON.stringify(body).slice(0,600),status:r.status,response:(r.text||'').slice(0,700),at:r.at,note:note||''});return r;}
function rec(step,verdict,expected,actual,extra={}){res[step]={step,verdict,expected,actual,calls:log[step]||res[step]?.calls||[],...extra};fs.writeFileSync(R,JSON.stringify(res,null,1));console.log(verdict.padEnd(8),step,'-',actual.slice(0,220));}
module.exports={login,call,rec,fx,saveFx,res,log,Sleep:ms=>new Promise(r=>setTimeout(r,ms))};
