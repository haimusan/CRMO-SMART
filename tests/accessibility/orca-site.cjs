const fs=require('fs');
const {chromium}=require('playwright-core');
const {execFileSync}=require('child_process');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const work=process.env.RUNNER_TEMP;
 const b=await chromium.launch({headless:false,executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage','--force-renderer-accessibility=complete','--disable-gpu','--no-first-run','--ozone-platform=x11']});
 try{
 const page=await b.newPage({reducedMotion:'reduce',viewport:{width:1360,height:820}});
 const log=[];
 const xdot=(...a)=>execFileSync('xdotool',a,{encoding:'utf8'}).trim();
 await page.goto('https://www.crmo.co.il/',{waitUntil:'domcontentloaded',timeout:80000});
 await page.locator('[data-acc-toggle]').waitFor({timeout:40000});
 const w=xdot('search','--onlyvisible','--name','קריאייטיב').split('\n').pop();
 xdot('windowfocus','--sync',w);
 async function key(k){xdot('key','--clearmodifiers',k);await wait(650)}
 async function stage(label,fn){console.log(label);const f=work+'/orca-debug.log';let start=fs.existsSync(f)?fs.statSync(f).size:0;await fn();await wait(950);let t=fs.existsSync(f)?fs.readFileSync(f).subarray(start).toString():'';log.push({label,focus:await page.evaluate(()=>({tag:document.activeElement?.tagName,text:(document.activeElement?.innerText||document.activeElement?.getAttribute('aria-label')||'').slice(0,95)})),speech:t.split('\n').filter(l=>l.includes('SPEECH OUTPUT:')).map(l=>l.split('SPEECH OUTPUT: ')[1].split(' {')[0]).slice(-30)});fs.writeFileSync(work+'/screen-results.json',JSON.stringify(log,null,2));}
 await stage('keyboard entry and skip link',async()=>{await key('Control_L+Home');await key('Tab')});
 await stage('next heading using the Orca H key',async()=>{await key('h')});
 await stage('gallery card and opening project',async()=>{await page.getByRole('button',{name:'Vodka Berlin',exact:true}).first().focus();await wait(500);await key('Return')});
 await stage('gallery navigation and return',async()=>{await key('Tab');await key('Escape')});
 await stage('accessibility disclosure and next reading line',async()=>{await page.locator('[data-acc-toggle]').focus();await wait(450);await key('Return');await key('Down');await key('Down')});
 await stage('contact form label',async()=>{await page.locator('#crmo-contact-person').focus();await wait(500);await key('Tab')});
 console.log(JSON.stringify(log,null,2));if(!log.some(x=>x.speech.some(y=>/[א-ת]/.test(y))))throw Error('No Hebrew speech was recorded from Orca');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
