// Shared UI helper: log in through the API, inject the cookies, drive the browser with screenshots.
const fs=require('fs'),path=require('path');
const {chromium,devices}=require('@playwright/test');
const {login}=require('./lib');
const B='https://traya-academy.dev.hav-g.in';
const OUT=path.join(__dirname,'evidence');fs.mkdirSync(OUT,{recursive:true});
async function open(email,{mobile=false,password='password'}={}){
  const s=await login(email,password);
  const browser=await chromium.launch();
  const ctx=await browser.newContext(mobile?{...devices['Pixel 7']}:{viewport:{width:1440,height:950}});
  await ctx.addCookies(Object.entries(s.jar).map(([name,value])=>({name,value,domain:'traya-academy.dev.hav-g.in',path:'/',secure:true,httpOnly:false,sameSite:'Lax'})));
  ctx.setDefaultNavigationTimeout(90000);ctx.setDefaultTimeout(45000);const page=await ctx.newPage();
  return {browser,ctx,page,s,shot:async(name)=>{await page.waitForTimeout(1500);const f=path.join(OUT,name+'.png');await page.screenshot({path:f,fullPage:true});return f;},
    text:async()=>(await page.locator('body').innerText()).replace(/\n+/g,' | ')};
}
module.exports={open,B,OUT};
// Real UI login (needed for the admin Switch View, which rejects API-minted sessions).
async function openUiLogin(email,password='password'){
  const {LoginPage}=require('../../pages/LoginPage');
  const browser=await chromium.launch();const ctx=await browser.newContext({viewport:{width:1440,height:950}});ctx.setDefaultNavigationTimeout(90000);ctx.setDefaultTimeout(45000);
  const page=await ctx.newPage();
  try{await new LoginPage(page).login({email,password});}catch(e){console.log('login note:',e.message.slice(0,120));}
  return {browser,ctx,page,shot:async(name)=>{await page.waitForTimeout(1500);const f=path.join(OUT,name+'.png');await page.screenshot({path:f,fullPage:true});return f;},text:async()=>(await page.locator('body').innerText()).replace(/\n+/g,' | ')};
}
module.exports.openUiLogin=openUiLogin;
