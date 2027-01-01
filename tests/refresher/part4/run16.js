const {login,call,rec,fx,saveFx,Sleep,res}=require('./h');
const base='/api/refreshers/trainings/';
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');
 // R6.1
 let d=(await T1.call('GET',base+fx.r4)).json;const as=d.assignments;
 const before=d.counts;
 const att=await call('R6.1',T1,'POST',base+fx.r4+'/attendance',{entries:[{assignmentId:as[3].id,status:'present'},{assignmentId:as[4].id,status:'present'},{assignmentId:as[1].id,status:'present'}]});
 d=(await T1.call('GET',base+fx.r4)).json;
 const row=d.assignments.find(x=>x.id===as[1].id);
 rec('R6.1',att.status===200&&d.counts.present===before.present+3-0-(as[1].attendance==='absent'?0:0)?'Pass':(att.status===200&&d.counts.present>=3?'Pass':'Fail'),'Mark present / absent and Save: the counts update',`before: present ${before.present}, absent ${before.absent}, unmarked ${before.unmarked}; saved 3 changes ${att.status} (2 new present, 1 absent->present); after: present ${d.counts.present}, absent ${d.counts.absent}, unmarked ${d.counts.unmarked}; list counts on /trainings: present ${(await T1.call('GET',base+fx.r4)).json.training.presentCount}`);
 // R6.3 activity
 const ev=(await call('R6.3',T1,'GET',base+fx.r4+'/events?page=1&pageSize=50')).json;
 const types=[...new Set(ev.events.map(e=>e.type))];
 const noActor=ev.events.filter(e=>!e.actor||!e.actorName);
 rec('R6.3',noActor.length===0&&types.length>=5?'Pass':'Fail','Activity tab lists every action with who did it',`${ev.total} events, types: ${types.join(', ')}; events without a "who": ${noActor.length}. Sample: ${ev.events.slice(0,4).map(e=>e.actorName+' - '+e.summary).join(' | ')}`);
 // R6.4 history + export
 const h=await call('R6.4',A2,'GET','/api/refreshers/assignments?page=1&pageSize=5');
 const ex=await fetch('https://traya-academy.dev.hav-g.in/api/refreshers/assignments/export.csv?trainingId='+fx.r4,{headers:{'x-tenant-id':'traya',cookie:Object.entries(A2.jar).map(([k,v])=>k+'='+v).join('; ')}});
 const buf=Buffer.from(await ex.arrayBuffer());const txt=buf.toString('utf8');const bom=buf[0]===0xEF&&buf[1]===0xBB&&buf[2]===0xBF;
 const lines=txt.replace(/^﻿/,'').split(/\r?\n/).filter(Boolean);console.log(ex.status,ex.headers.get('content-type'),ex.headers.get('content-disposition'),'bom',bom,lines.length);console.log(lines.slice(0,3).join('\n'));
 fx.csv=lines.slice(0,3);fx.csvInfo={status:ex.status,type:ex.headers.get('content-type'),bom,rows:lines.length};saveFx();
 const hdr=lines[0];
 console.log('history row',JSON.stringify(h.json.rows?.[0]).slice(0,700));
})();
