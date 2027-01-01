const B='https://traya-academy.dev.hav-g.in';
(async()=>{
 const html=await (await fetch(B+'/')).text();
 const srcs=[...html.matchAll(/(?:src|href)="([^"]+\.js[^"]*)"/g)].map(m=>m[1]);
 const seen=new Set();const found=new Set();
 async function scan(u){if(seen.has(u))return;seen.add(u);const url=u.startsWith('http')?u:B+u;let t;try{t=await (await fetch(url)).text()}catch{return}
  for(const m of t.matchAll(/["'`](\/api\/refreshers[^"'`]*)["'`]/g))found.add(m[1]);
  for(const m of t.matchAll(/\/_next\/static\/[^"'`\\ ]+\.js/g)) if(seen.size<400) await scan(m[0]);}
 for(const s of srcs)await scan(s);
 console.log(seen.size);console.log([...found].sort().join('\n'));
})();
