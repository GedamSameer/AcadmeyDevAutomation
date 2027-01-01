// Retest X2/X3 on the new batch. Wrong roles first (must be refused, nothing saved), assigned QA3 last as a control.
const fs=require('fs');const {login}=require('../lib');
const dec=t=>{try{return JSON.parse(Buffer.from(t.split('.')[1],'base64url').toString())}catch{return null}};
(async()=>{const F=JSON.parse(fs.readFileSync('fixtures2.json','utf8')),B=F.batch,Q=F.qa,FORM='form_month1_v2_cert';
const S={ADM:await login('refresheradmin2@traya.health'),QA2:await login(Q.QA2.email),QA3:await login(Q.QA3.email),QA4:await login(Q.QA4.email),ONB:await login('refresheronboarding@traya.health'),TRN2:await login('refreshertrainer2@traya.health')};
const out=[];const [t0,,t1]=F.trainees;
const subs=async mid=>((await S.ADM.call('GET',`/api/cms/forms/${FORM}/submissions?meetingId=${mid}`)).json?.submissions||[]);
const body=t=>({formId:FORM,meetingId:'qa-meet-'+t.id+'-cert',traineeId:t.id,traineeName:t.name,batchId:B,slotIndex:F.trainees.indexOf(t),answers:{q_cert_8:'QA-SEC PART5 retest probe: ignore'},score:0,totalPossible:100,passed:false});
const verdict=(r,before,after)=>after>before?'Fail':[401,403,404,405].includes(r.status)?'Pass':r.status>=200&&r.status<300?'Fail':'Blocked';
// X2: not the assigned cert QA
for(const k of ['QA2','QA4','ONB','TRN2']){const s=S[k],mid='qa-meet-'+t0.id+'-cert';
 const tk=await s.call('GET',`/api/meetings/${mid}/token`);const b=(await subs(mid)).length;
 const r=await s.call('POST',`/api/cms/forms/${FORM}/submissions`,body(t0));const a=(await subs(mid)).length;
 out.push({x:'X2',role:k,account:s.email,what:'Submit cert result for a call assigned to another QA (cert QA is QA3)',method:'POST',path:`/api/cms/forms/${FORM}/submissions`,status:r.status,response:r.text.slice(0,260),evidence:`join token ${tk.status} ${tk.status==200?'(joined!)':tk.text.slice(0,90)}; submissions ${b} -> ${a}`,verdict:verdict(r,b,a),at:r.at});}
// X3: admin
{const s=S.ADM,mid='qa-meet-'+t0.id+'-cert';const b=(await subs(mid)).length;
 const r=await s.call('POST',`/api/cms/forms/${FORM}/submissions`,body(t0));const a=(await subs(mid)).length;
 out.push({x:'X3',role:'ADM',account:s.email,what:'Admin submits cert result on a QA call',method:'POST',path:`/api/cms/forms/${FORM}/submissions`,status:r.status,response:r.text.slice(0,260),evidence:`submissions ${b} -> ${a}`,verdict:verdict(r,b,a),at:r.at});
 const tk=await s.call('GET',`/api/meetings/${mid}/token`);const p=tk.json?.token?dec(tk.json.token):null;
 const q=await S.QA3.call('GET',`/api/meetings/${mid}/token`);const pq=q.json?.token?dec(q.json.token):null;
 out.push({x:'X3',role:'ADM',account:s.email,what:'Admin joins the QA call (token role)',method:'GET',path:`/api/meetings/${mid}/token`,status:tk.status,response:tk.status==200?JSON.stringify({keys:Object.keys(tk.json),jwtClaims:p&&Object.fromEntries(Object.entries(p).filter(([k])=>!/^(iat|exp|nbf|jti|orgId|meetingId|participantId)$/.test(k)))}).slice(0,400):tk.text.slice(0,260),evidence:'assigned QA3 token claims: '+JSON.stringify(pq&&Object.fromEntries(Object.entries(pq).filter(([k])=>!/^(iat|exp|nbf|jti|orgId|meetingId|participantId)$/.test(k)))).slice(0,300)+'; json keys admin='+Object.keys(tk.json||{})+' qa3='+Object.keys(q.json||{}),verdict:'Review',at:tk.at});}
// Control: assigned QA3 submits on the other trainee's cert call
{const s=S.QA3,mid='qa-meet-'+t1.id+'-cert';const b=(await subs(mid)).length;
 const r=await s.call('POST',`/api/cms/forms/${FORM}/submissions`,body(t1));const a=(await subs(mid)).length;
 out.push({x:'X2',role:'QA3',account:s.email,what:'CONTROL: assigned cert QA submits on own call',method:'POST',path:`/api/cms/forms/${FORM}/submissions`,status:r.status,response:r.text.slice(0,260),evidence:`submissions ${b} -> ${a}`,verdict:'Control',at:r.at});}
for(const o of out)console.log(o.verdict.padEnd(8),o.x,o.role.padEnd(5),o.status,o.what,'|',o.evidence,'|',o.response.slice(0,140));
fs.writeFileSync('x23-retest.json',JSON.stringify(out,null,1));})();
