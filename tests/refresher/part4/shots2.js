const {chromium}=require('@playwright/test');const fs=require('fs');
const want={'R1.4':[['r14rt3_admin_role','R1.4-mool-admin-traya-only-message']],
'R3.2':[['up3-small_pdf','R3.2-pdf-upload-blocked-cors'],['up3-video_105mb_mp4','R3.2-105mb-video-upload-blocked-cors'],['up3-doc_51mb_pdf','R3.2-51mb-document-refused'],['up3-bad_exe','R3.2-exe-file-refused']]};
(async()=>{const b=await chromium.launch();const p=await b.newPage();const files={};const map={};
 for(const [k,arr] of Object.entries(want)){map[k]=[];for(const [src,name] of arr){const path='evidence/'+src+'.png';if(!fs.existsSync(path)){console.log('missing',src);continue;}
  const b64=fs.readFileSync(path).toString('base64');
  files[name]=await p.evaluate(async(b64)=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const W=Math.min(1000,img.width),H=Math.round(img.height*W/img.width);const c=document.createElement('canvas');c.width=W;c.height=Math.min(H,1500);c.getContext('2d').drawImage(img,0,0,W,H);return c.toDataURL('image/webp',0.6);},b64);map[k].push(name);}}
 fs.writeFileSync('shots2.json',JSON.stringify({files,map}));console.log(Object.keys(files),Math.round(JSON.stringify(files).length/1024)+'KB');await b.close();})();
