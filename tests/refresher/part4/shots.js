const {chromium}=require('@playwright/test');const fs=require('fs');
const want={'R1.1':['R1.1-onb-refreshers-page','R1.1-qa2-refreshers-page'],'R1.2':['R1.2-trainer2-cohorts'],'R1.3':['R1.3-admin2-cohorts'],'R1.5':['R1.5-1-start-trainer-cohorts','R1.5-2-academy-admin-cohorts'],
'R2.1':['R2.1-2-save-empty','R2.1-3-name-only'],'R4.1':['R4.1-1-draft-3-assigned-no-email'],'R4.2':['R4.2-1-publish-dialog'],'R4.7':['R4.7-2-batch-preview'],
'R5.1':['R5.1-1-logged-out-link','R5.1-2-after-login'],'R5.2':['R5.2-1-banner-unread','R5.2-2-no-banner-zero-unread'],'R5.3':['R5.3-1-desktop-refreshers','R5.3-2-mobile-refreshers'],
'R6.1':['R6.1-1-detail'],'R6.2':['R6.2-1-marked-unsaved','R6.2-2-after-close'],'R6.5':['R6.5-trainee-profile']};
(async()=>{
 const b=await chromium.launch();const p=await b.newPage();const out={};const map={};
 for(const [k,fs_] of Object.entries(want)){map[k]=[];for(const f of fs_){const path='evidence/'+f+'.png';if(!fs.existsSync(path)){console.log('missing',f);continue;}
  const b64=fs.readFileSync(path).toString('base64');
  const uri=await p.evaluate(async(b64)=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const W=Math.min(1000,img.width),H=Math.round(img.height*W/img.width);const H2=Math.min(H,1500);const c=document.createElement('canvas');c.width=W;c.height=H2;c.getContext('2d').drawImage(img,0,0,W,H);return c.toDataURL('image/webp',0.6);},b64);
  out[f]=uri;map[k].push(f);}}
 fs.writeFileSync('shots.json',JSON.stringify({files:out,map}));console.log(Object.keys(out).length,Math.round(JSON.stringify(out).length/1024)+' KB');await b.close();
})();
