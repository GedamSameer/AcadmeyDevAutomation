// Part 2 (all the ways of adding people to a batch): API client + fixtures. Every call is logged to log.json as evidence.
const fs=require('fs'),path=require('path');
const {login,B}=require('../part5/lib.js');
const LOG=path.join(__dirname,'log.json');
let log=fs.existsSync(LOG)?JSON.parse(fs.readFileSync(LOG,'utf8')):[];
const flush=()=>fs.writeFileSync(LOG,JSON.stringify(log));
const WHO={ADM:'refresheradmin2',ADM1:'refresheradmin1',TRN1:'refreshertrainer1',TRN2:'refreshertrainer2',ONB:'refresheronboarding',QA2:'refresherqa2',QA3:'refresherqa3'};
const S={};
async function init(){for(const [k,v] of Object.entries(WHO))S[k]=await login(v+'@traya.health');return S;}
async function api(who,method,p,body,tag){
  const r=await S[who].call(method,p,body);
  // the Session.call truncates text at 4000 chars; re-fetch full text only when needed
  const full=r.json!==null?r.json:(()=>{try{return JSON.parse(r.text)}catch{return null}})();
  const e={tag:tag||null,who,method,path:p,req:body===undefined?undefined:body,status:r.status,res:full??r.text.slice(0,500),at:r.at};
  log.push(e);flush();return {status:r.status,j:full,text:r.text};
}
const rnd=n=>Array.from({length:n},()=>Math.floor(Math.random()*10)).join('');
const L=['Aarav','Diya','Kabir','Meera','Rohan','Sana','Vikram','Isha','Neel','Tara','Yash','Zoya'];
let seq=Date.now()%100000;
function newPerson(tag){seq++;const g=seq%2?'Male':'Female';
  return {name:`QA P2 ${tag} ${L[seq%L.length]}${seq%1000}`,phone:'9'+rnd(9),emp:`QAP2${String(seq).padStart(5,'0')}`,gender:g,score:String(5+seq%4),tin:rnd(6),dob:'15-09-199'+(seq%9)};}
const rowOf=p=>[p.name,p.phone,'trainee','','HINDI',p.emp,'',p.gender,p.score,p.tin,p.dob];
const header=(batchNo,trackId,type,o={})=>({reportingManager:'refreshertrainer1@traya.health',teamLeader:'refreshertrainer1@traya.health',teamLeaderName:'Refresher Trainer1',role:'chat',group:'Online / Probeg',trackId,house:'Outsource',location:'Bangalore',partnerCode:'TR',cityCode:'BA',batchNo:String(batchNo),partnerName:'Traya',doj:'2026-12-17',trainingStart:'2026-12-17',batchType:type,...o});
module.exports={init,S,api,log:()=>log,flush,newPerson,rowOf,header,B,WHO};
// results recorder: cases.json is the source for the report
const CASES=path.join(__dirname,'cases.json');
function rec(c){const a=fs.existsSync(CASES)?JSON.parse(fs.readFileSync(CASES,'utf8')):[];const i=a.findIndex(x=>x.id===c.id);if(i>=0)a[i]=c;else a.push(c);fs.writeFileSync(CASES,JSON.stringify(a,null,1));console.log(`[${c.verdict}] ${c.id} ${c.title}`);}
module.exports.rec=rec;
