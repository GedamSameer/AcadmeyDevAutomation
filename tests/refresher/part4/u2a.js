const {open,B}=require('./ui');
(async()=>{const u=await open('refreshertrainer2@traya.health');const p=u.page;
 await p.goto(B+'/admin/refreshers');await p.waitForLoadState('networkidle').catch(()=>{});await p.waitForTimeout(3000);
 console.log(p.url());console.log((await u.text()).slice(0,900));await u.shot('dbg-trainer2');
 console.log((await p.locator('body').ariaSnapshot()).slice(0,1800));await u.browser.close();})();
