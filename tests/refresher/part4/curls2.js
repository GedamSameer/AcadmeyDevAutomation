const {login}=require('./lib');const {execFileSync}=require('child_process');const fx=require('./fx.json');const fs=require('fs');
const B='https://traya-academy.dev.hav-g.in';
const red=s=>s.replace(/X-Amz-Signature=[0-9a-f]+/g,'X-Amz-Signature=<sig>').replace(/X-Amz-Credential=[^&"\s\\]+/g,'X-Amz-Credential=<cred>').replace(/X-Amz-Security-Token=[^&"\s\\]+/g,'X-Amz-Security-Token=<token>');
(async()=>{
 const Q2=await login('refresherqa2@traya.health');const ck=Object.entries(Q2.jar).map(([k,v])=>k+'='+v).join('; ');
 const o=execFileSync('curl.exe',['-sS','-i','--max-time','40',B+'/api/refreshers/mine','-H','x-tenant-id: traya','-H','Cookie: '+ck],{encoding:'utf8'});
 const [head,...rest]=o.split(/\r?\n\r?\n/);const j=JSON.parse(rest.join('\n\n'));
 const r=j.refreshers.find(x=>x.training.id===fx.rc);
 const slim={refreshers:[{training:{id:r.training.id,title:r.training.title,status:r.training.status,materials:r.training.materials.filter(m=>m.kind!=='link').map(m=>({kind:m.kind,title:m.title,contentType:m.contentType,sizeBytes:m.sizeBytes,available:m.available,viewUrl:m.viewUrl}))},acknowledgedAt:r.acknowledgedAt}],'...':'(trimmed: other fields and link materials omitted)'};
 const resp=red(head.split(/\r?\n/)[0]+'\n'+head.split(/\r?\n/).filter(l=>/^content-type/i.test(l)).join('\n')+'\n\n'+JSON.stringify(slim,null,1));
 fs.writeFileSync('curls2.json',JSON.stringify({curl:`curl -i '${B}/api/refreshers/mine' -H 'x-tenant-id: traya' -H 'Cookie: <coach session cookie (refresherqa2@)>'`,response:resp}));
 console.log(resp.slice(0,1500));
})();
