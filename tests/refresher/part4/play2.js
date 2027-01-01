const {execFileSync}=require('child_process');const fs=require('fs');const ms=JSON.parse(fs.readFileSync('play-mats.json','utf8')).filter(m=>m.viewUrl);const B='https://traya-academy.dev.hav-g.in';
const red=s=>s.replace(/X-Amz-Signature=[0-9a-f]+/g,'X-Amz-Signature=<sig>').replace(/X-Amz-Credential=[^&"\s]+/g,'X-Amz-Credential=<cred>').replace(/X-Amz-Security-Token=[^&"\s]+/g,'X-Amz-Security-Token=<token>');
const out=[];
for(const m of ms){for(const withOrigin of [false,true]){
 const a=['-sS','-D','-','-o','NUL','-r','0-99','--max-time','30',...(withOrigin?['-H','Origin: '+B]:[]),m.viewUrl];
 let o;try{o=execFileSync('curl.exe',a,{encoding:'utf8'});}catch(e){o=(e.stdout||'')+'[curl exit '+e.status+']'}
 const shown=`curl -i -r 0-99 ${withOrigin?`-H 'Origin: ${B}' `:''}'${red(m.viewUrl)}'`;
 out.push({file:m.title,origin:withOrigin,curl:shown,response:red(o).trim()});console.log('\n$',shown.slice(0,160),'...\n',red(o).split('\n').filter(l=>/HTTP|Content-Type|Content-Disp|Access-Control|Content-Range|Vary/i.test(l)).join('\n'));}}
fs.writeFileSync('play-curls.json',JSON.stringify(out,null,1));
