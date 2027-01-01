const {open,B}=require('./ui');const fs=require('fs');const {login}=require('./lib');const fx=require('./fx.json');
(async()=>{
 const out={};
 // R5.2 banner with unread
 let u=await open('refresherqa2@traya.health');let p=u.page;
 await p.goto(B+'/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);
 let t=await u.text();out.unreadText=(t.match(/You have \d+ unread refresher[^|]*(\|[^|]*)?/i)||['(no banner)'])[0];console.log('qa2 home banner:',out.unreadText);await u.shot('R5.2-1-banner-unread');
 const mine=(await u.s.call('GET','/api/refreshers/mine')).json.refreshers.filter(x=>x.training.status==='published'&&!x.acknowledgedAt).length;out.unreadApi=mine;console.log('unread per API',mine);
 // viewing the page on desktop: click the link material, trainer sees Opened
 await p.goto(B+'/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4000);await u.shot('R5.3-1-desktop-refreshers');
 const link=p.getByRole('link',{name:/QA read link/}).first();out.linkHref=await link.getAttribute('href').catch(()=>null);out.linkTarget=await link.getAttribute('target').catch(()=>null);console.log('link',out.linkHref,out.linkTarget);
 await u.browser.close();
 // R5.3 mobile emulation
 u=await open('refresherqa2@traya.health',{mobile:true});p=u.page;await p.goto(B+'/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);await u.shot('R5.3-2-mobile-refreshers');out.mobileOk=/QA-P4 Coach read check/.test(await u.text());
 await p.goto(B+'/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4000);await u.shot('R5.2-3-banner-mobile');
 await u.browser.close();
 // R5.2 zero unread: acknowledge everything for qa3, then check
 const Q3=await login('refresherqa3@traya.health');
 for(const r of (await Q3.call('GET','/api/refreshers/mine')).json.refreshers){if(r.training.status==='published'&&!r.acknowledgedAt)await Q3.call('POST','/api/refreshers/mine/'+r.assignmentId+'/acknowledge');}
 const left=(await Q3.call('GET','/api/refreshers/mine')).json.refreshers.filter(x=>x.training.status==='published'&&!x.acknowledgedAt).length;
 u=await open('refresherqa3@traya.health');p=u.page;await p.goto(B+'/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);t=await u.text();
 out.zeroLeft=left;out.zeroBanner=/You have \d+ unread/i.test(t);console.log('qa3 unread',left,'banner shown',out.zeroBanner);await u.shot('R5.2-2-no-banner-zero-unread');await u.browser.close();
 fs.writeFileSync('ui-r52.json',JSON.stringify(out));
})();
