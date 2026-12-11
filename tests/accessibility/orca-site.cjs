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
 const assert=require('node:assert/strict');
 const xdot=(...a)=>execFileSync('xdotool',a,{encoding:'utf8'}).trim();
 await page.goto('https://www.crmo.co.il/',{waitUntil:'domcontentloaded',timeout:80000});
 await page.locator('[data-acc-toggle]').waitFor({timeout:40000});
 assert.equal(String(await page.evaluate(()=>window.CRMO_CONFIG.release)),'3355');
 const w=xdot('search','--onlyvisible','--name','קריאייטיב').split('\n').pop();
 xdot('windowfocus','--sync',w);
 async function key(k){xdot('key','--clearmodifiers',k);await wait(650)}
 async function stage(label,fn){console.log(label);const f=work+'/orca-debug.log';let start=fs.existsSync(f)?fs.statSync(f).size:0;await fn();await wait(950);let t=fs.existsSync(f)?fs.readFileSync(f).subarray(start).toString():'';log.push({label,focus:await page.evaluate(()=>({tag:document.activeElement?.tagName,text:(document.activeElement?.innerText||document.activeElement?.getAttribute('aria-label')||'').slice(0,95)})),speech:t.split('\n').filter(l=>l.includes('SPEECH OUTPUT:')).map(l=>l.split('SPEECH OUTPUT: ')[1].split(' {')[0]).slice(-30)});fs.writeFileSync(work+'/screen-results.json',JSON.stringify(log,null,2));}
 await stage('keyboard entry and skip link',async()=>{await key('Control_L+Home');await key('Tab')});
 await stage('next heading using the Orca H key',async()=>{await key('h')});
 await stage('navigate real gallery section headings by level',async()=>{
  await key('Control_L+Home');
  await key('2');await key('2');
  const categories=page.locator('h2.crmo3047-gallery-title');
  assert(await categories.count()>3,'Missing gallery headings');
 });
 await stage('gallery card and opening project',async()=>{await page.getByRole('button',{name:'Vodka Berlin',exact:true}).first().focus();await wait(500);await key('Return')});
 await stage('gallery navigation and return',async()=>{await key('Tab');await key('Escape')});
 await stage('accessibility disclosure and next reading line',async()=>{await page.locator('[data-acc-toggle]').focus();await wait(450);await key('Return');await key('Down');await key('Down')});
 assert.equal(await page.locator('[data-acc-toggle]').getAttribute('aria-expanded'),'true');
 await stage('accessibility email link',async()=>{await page.locator('#accessibility a[href^="mailto:"]').focus();await wait(650)});
 await stage('accessibility telephone link',async()=>{await key('Tab')});
 await stage('contact form label',async()=>{await page.locator('#crmo-contact-person').focus();await wait(500);await key('Tab')});
 await stage('project image and selected thumbnail',async()=>{
  const item=page.getByRole('button',{name:/מחסני הנעלה.*ראש העין/}).first();await item.focus();await wait(250);await key('Return');
  const thumb=page.locator('dialog[open] .crmo3045-thumb').nth(2);await thumb.focus();await wait(400);await key('Return');
  assert(await thumb.evaluate(e=>e===document.activeElement));
  const alt=await page.locator('dialog[open] img.crmo3045-lb-media').getAttribute('alt');assert(alt?.includes('קופסאות נעליים'));
  await wait(900);
  await key('Escape');
 });
 await page.goto('https://www.crmo.co.il/exhibitions/',{waitUntil:'domcontentloaded'});
 const hp=page.getByRole('button',{name:'HP',exact:true}).first();
 await hp.waitFor({timeout:45000});
 await stage('reviewed HP exhibit image in Hebrew',async()=>{
  await hp.focus();
  await key('Return');
  const dialog=page.locator('dialog[open]');
  const thumb=dialog.locator('.crmo3045-thumb').first();
  await thumb.focus();
  await wait(1500);
  const description=await dialog.locator('img.crmo3045-lb-media').getAttribute('alt');
  assert(description.startsWith('ביתן HP ואינטל'));
 });
 await key('Escape');
 await key('Tab');await key('Tab');await key('Tab');
 let spoken='';
 for(let i=0;i<18;i++){
  spoken=fs.readFileSync(work+'/orca-debug.log','utf8').split('\n').filter(x=>x.includes('SPEECH OUTPUT:')).join('\n');
  if(spoken.includes('עמדות הדגמה'))break;
  await key('Tab');
 }
 const headingEvidence=spoken.split('\n').filter(line=>/Sales Oriented Design|brands shape decisions/i.test(line));
 assert(headingEvidence.some(line=>/heading|כותרת/i.test(line)), 'Missing speech from navigation by gallery heading');
 console.log('Verified category heading:',headingEvidence.find(line=>/heading|כותרת/i.test(line)));
 console.log('Verified HP speech:',spoken.split('\n').find(x=>x.includes('עמדות הדגמה')));
 assert(spoken.includes('קופסאות נעליים'),'Missing newly published shoe-store image description in speech');
 console.log('New third shoe-store thumbnail announced:',spoken.split('\n').find(x=>x.includes('קופסאות נעליים')));
 assert(spoken.includes('עמדות הדגמה')||spoken.includes('ואינטל'), 'Orca did not speak the reviewed exhibit description');
 await key('Escape');
 await key('Control_L+0');
 const initialScale=await page.evaluate(()=>window.devicePixelRatio);
 for(let i=0;i<6 && await page.evaluate(()=>window.devicePixelRatio)<initialScale*1.95;i++)await key('Control_L+equal');
 const zoom=await page.evaluate(()=>window.devicePixelRatio)/initialScale;
 assert(zoom>=1.95,'200 percent browser zoom was not applied: '+zoom);
 await hp.focus();await key('Return');
 const largeDialog=page.locator('dialog[open]');
 await largeDialog.waitFor({timeout:10000});
 const close=largeDialog.getByRole('button',{name:'סגירת הגלריה'});await close.focus();await key('Return');
 assert(await hp.evaluate(e=>e===document.activeElement),'Focus did not return at 200 percent zoom');
 console.log('200 percent browser zoom: project opens and closes, focus returns. Actual scale',zoom);
 await key('Control_L+0');
 assert.equal(log.find(e=>e.label==='gallery navigation and return').focus.tag,'BUTTON');
 console.log(JSON.stringify(log,null,2));if(!log.some(x=>x.speech.some(y=>/[א-ת]/.test(y))))throw Error('No Hebrew speech was recorded from Orca');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
