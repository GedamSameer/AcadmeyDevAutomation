const {login}=require('./lib');const {execFileSync}=require('child_process');const fx=require('./fx.json');const fs=require('fs');
const B='https://traya-academy.dev.hav-g.in';
(async()=>{
 const T2=await login('refreshertrainer2@traya.health');
 const cookie=Object.entries(T2.jar).map(([k,v])=>k+'='+v).join('; ');
 const tid='33a7de83-4b65-4d2d-bbea-490049e8b483';const out=[];
 const run=(label,shown,args)=>{let o;try{o=execFileSync('curl.exe',['-sS','-i','--max-time','40',...args],{encoding:'utf8'});}catch(e){o=(e.stdout||'')+'\n[curl exit '+e.status+'] '+(e.stderr||'');}
  const raw=o;o=o.replace(/X-Amz-Signature=[0-9a-f]+/g,'X-Amz-Signature=<redacted>').replace(/X-Amz-Security-Token=[^&"\s]+/g,'X-Amz-Security-Token=<redacted>').replace(/X-Amz-Credential=[^&"\s]+/g,'X-Amz-Credential=<redacted>');
  out.push({label,curl:shown,response:o.slice(0,2500)});return raw;};
 // 1 get upload URL
 const body='{"fileName":"qa.pdf","contentType":"application/pdf","sizeBytes":20480}';
 const o1=run('1. Ask the API for a signed upload URL (works, 200)',`curl -i -X POST '${B}/api/refreshers/trainings/${tid}/upload-url' -H 'x-tenant-id: traya' -H 'content-type: application/json' -H 'Cookie: <trainer session cookie>' --data '${body}'`,['-X','POST',`${B}/api/refreshers/trainings/${tid}/upload-url`,'-H','x-tenant-id: traya','-H','content-type: application/json','-H','Cookie: '+cookie,'--data',body]);
 const j=JSON.parse(o1.split(/\r?\n\r?\n/).slice(-1)[0]);const url=j.uploadUrl;console.log(Object.keys(j),JSON.stringify(j.requiredHeaders));
 const short=u=>u.replace(/X-Amz-Signature=[0-9a-f]+/,'X-Amz-Signature=<sig>').replace(/X-Amz-Credential=[^&]+/,'X-Amz-Credential=<cred>').replace(/X-Amz-Security-Token=[^&]+/,'X-Amz-Security-Token=<token>');
 const hdrs=Object.entries(j.requiredHeaders||{}).flatMap(([k,v])=>['-H',`${k}: ${v}`]);
 const hshown=Object.entries(j.requiredHeaders||{}).map(([k,v])=>`-H '${k}: ${v}'`).join(' ');
 // 2 preflight like the browser
 run('2. Browser preflight (OPTIONS) to S3 from the Academy origin: refused, 403',`curl -i -X OPTIONS '${short(url)}' -H 'Origin: ${B}' -H 'Access-Control-Request-Method: PUT' -H 'Access-Control-Request-Headers: content-type${Object.keys(j.requiredHeaders||{}).filter(k=>k.toLowerCase()!=='content-type').length?','+Object.keys(j.requiredHeaders).filter(k=>k.toLowerCase()!=='content-type').map(s=>s.toLowerCase()).join(','):''}'`,['-X','OPTIONS',url,'-H','Origin: '+B,'-H','Access-Control-Request-Method: PUT','-H','Access-Control-Request-Headers: '+['content-type',...Object.keys(j.requiredHeaders||{}).map(s=>s.toLowerCase()).filter(k=>k!=='content-type')].join(',')]);
 // 3 PUT with origin (what browser would send after preflight)
 fs.writeFileSync('qa.pdf',Buffer.alloc(20480));
 run('3. The same signed URL without a browser origin (works, 200): proves the URL and bucket are fine and only CORS is missing',`curl -i -X PUT '${short(url)}' ${hshown} --data-binary @qa.pdf`,['-X','PUT',url,...hdrs,'--data-binary','@qa.pdf']);
 // 5.3: material view url after upload? check what coach card/api returns for a file material: none exist. record
 fs.writeFileSync('curls.json',JSON.stringify(out,null,1));
 for(const x of out){console.log('\n#',x.label,'\n$',x.curl,'\n',x.response.slice(0,900));}
})();
