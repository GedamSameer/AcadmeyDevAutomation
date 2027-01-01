const {openUiLogin,B}=require('./ui');
(async()=>{
 const u=await openUiLogin('refresheradmin1@traya.health');const p=u.page;const out={};
 const closeModal=async()=>{const cl=p.getByRole('button',{name:'Close',exact:true});if(await cl.count())await cl.first().click().catch(()=>{});};
 const chk=async(tag)=>{await p.goto(B+'/trainee/tr-d28f5bb4',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4500);await closeModal();
  const n=await p.getByRole('button',{name:/Change batch|Move batch|Reassign/i}).count()+await p.getByRole('menuitem',{name:/Change batch|Move batch/i}).count()+await p.getByText(/Change batch/i).count();
  await u.shot('R1.5-'+tag+'-trainee-profile');out[tag]=n;console.log(tag,'Change batch controls:',n,(await u.text()).slice(0,160));};
 await chk('1-start-trainer');
 const sw=async(view)=>{await p.getByText('Refresher Admin1',{exact:true}).first().click();await p.waitForTimeout(800);await p.getByRole('button',{name:view,exact:true}).click();await p.waitForTimeout(3500);};
 await sw('Academy Admin');await chk('2-academy-admin');await sw('Trainer');await chk('3-trainer-again');
 require('fs').writeFileSync('ui-r15b.json',JSON.stringify(out));await u.browser.close();
})();
