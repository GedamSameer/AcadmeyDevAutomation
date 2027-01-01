const {openUiLogin,B}=require('./ui');
(async()=>{
 const u=await openUiLogin('refresheradmin1@traya.health');const p=u.page;const out={};
 const closeModal=async()=>{const cl=p.getByRole('button',{name:'Close',exact:true});if(await cl.count())await cl.first().click().catch(()=>{});};
 const cohortsView=async(tag)=>{await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(3500);await closeModal();
  await p.getByRole('button',{name:/^Cohorts/}).or(p.getByRole('tab',{name:/^Cohorts/})).first().click();await p.waitForTimeout(2500);
  const b=(await p.getByRole('button').allInnerTexts()).filter(x=>/New cohort/i.test(x)).length;
  const ed=await p.locator('button[title*="Edit" i],button[title*="Archive" i],button[aria-label*="Edit" i],button[aria-label*="Archive" i]').count();
  await u.shot('R1.5-'+tag+'-cohorts');out[tag]={newCohortButton:b,editArchiveButtons:ed};console.log(tag,out[tag]);};
 const sw=async(view)=>{await p.getByText('Refresher Admin1',{exact:true}).first().click();await p.waitForTimeout(800);await p.getByRole('button',{name:view,exact:true}).click();await p.waitForTimeout(3500);};
 await cohortsView('1-start-trainer');
 await sw('Academy Admin');await cohortsView('2-academy-admin');
 await sw('Trainer');await cohortsView('3-trainer-again');
 require('fs').writeFileSync('ui-r15.json',JSON.stringify(out));
 await u.browser.close();
})();
