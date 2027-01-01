const B='https://traya-academy.dev.hav-g.in';
(async()=>{
 const html=await (await fetch(B+'/')).text();
 const srcs=[...html.matchAll(/(?:src|href)="([^"]+\.js[^"]*)"/g)].map(m=>m[1]);
 const seen=new Set();const out=[];
 async function scan(u){if(seen.has(u))return;seen.add(u);const url=u.startsWith('http')?u:B+u;let t;try{t=await (await fetch(url)).text()}catch{return}
  if(/refreshers/.test(t)){for(const m of t.matchAll(/.{0,60}refreshers.{0,120}/g))out.push(u.slice(-30)+' :: '+m[0].replace(/\s+/g,' '));}
  for(const m of t.matchAll(/(?:\/assets|\/_next\/static|\/static)\/[^"'`\\ )]+\.js/g)) if(seen.size<300) await scan(m[0]);}
 for(const s of srcs)await scan(s);
 console.log(seen.size,out.length);console.log(out.slice(0,60).join('\n'));
})();
