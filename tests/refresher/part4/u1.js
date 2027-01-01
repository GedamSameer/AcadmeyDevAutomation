const {open,B}=require('./ui');
(async()=>{
 for(const [tag,email] of [['onb','refresheronboarding@traya.health'],['qa2','refresherqa2@traya.health']]){
  const u=await open(email);const p=u.page;
  await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForLoadState('networkidle').catch(()=>{});
  console.log(tag,p.url(),(await u.text()).slice(0,500));await u.shot('R1.1-'+tag+'-refreshers-page');
  const nav=await p.getByRole('navigation').allInnerTexts().catch(()=>[]);console.log(tag,'nav:',nav.join(' // ').replace(/\n/g,' ').slice(0,300));
  await u.browser.close();
 }
})();
