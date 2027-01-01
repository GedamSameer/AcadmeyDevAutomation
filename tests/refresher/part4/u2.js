const {open,B}=require('./ui');
(async()=>{
 const info={};
 for(const [tag,email] of [['trainer2','refreshertrainer2@traya.health'],['admin2','refresheradmin2@traya.health']]){
  const u=await open(email);const p=u.page;
  await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForLoadState('networkidle').catch(()=>{});await p.waitForTimeout(2500);const cl=p.getByRole('button',{name:'Close',exact:true});if(await cl.count())await cl.first().click().catch(()=>{});await p.waitForTimeout(500);
  const tabs=await p.getByRole('button',{name:/^(Trainings|History|Cohorts)/}).allInnerTexts();console.log(tag,'tabs',tabs.join(' | '));
  await u.shot('R1.'+(tag==='trainer2'?2:3)+'-'+tag+'-trainings');
  await p.getByRole('button',{name:/^History/}).or(p.getByRole('tab',{name:/^History/})).first().click();await p.waitForTimeout(2000);await u.shot('R1.'+(tag==='trainer2'?2:3)+'-'+tag+'-history');
  await p.getByRole('button',{name:/^Cohorts/}).or(p.getByRole('tab',{name:/^Cohorts/})).first().click();await p.waitForTimeout(2500);
  const btns=await p.getByRole('button').allInnerTexts();const w=btns.filter(b=>/New cohort|Edit|Archive|Unarchive/i.test(b));
  console.log(tag,'cohort write buttons:',w.length,w.slice(0,5).join(','));
  await u.shot('R1.'+(tag==='trainer2'?2:3)+'-'+tag+'-cohorts');
  info[tag]={tabs,write:w};
  await u.browser.close();
 }
 require('fs').writeFileSync('ui-r1.json',JSON.stringify(info,null,1));
})();
