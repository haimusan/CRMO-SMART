/* Approved public services and request-only consultation. */
(()=>{'use strict';
 const icon=(n)=>`<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="${['M10 54V20h44v34M7 20l7-10h36l7 10M23 54V34h18v20M15 27h7m20 0h7','M8 52h48M13 52V23h38v29M9 23l7-12h32l7 12M22 31h20v13H22z','M8 54V13h48v41M8 21h48M17 54V31h30v23M24 13V7m16 6V7','M12 50V13h40v37M20 22h24m-24 9h17M22 54l10-11 10 11'][n]}"/></svg>`;
 function book(){document.querySelector('#crmo-consultation-dialog')?.showModal()}
 const section=document.createElement('section');section.className='crmo-services';section.id='services';
 section.innerHTML=`<div class="service-heading"><p class="service-eyebrow">מהרעיון ועד לנקודת המפגש</p><h2>השירותים שלנו</h2><p>מתכננים את המקום שבו המותג פוגש אנשים.</p></div><div class="service-grid">${[
 ['חנויות וחללי מסחר','חלל, מסלול לקוח ותצוגה שעובדים יחד.','/store-design/','לעיצוב חנויות'],
 ['דוכנים ופופ־אפים','נוכחות מדויקת גם בשטח קטן.','/kiosk-design/','לעיצוב דוכנים'],
 ['ביתנים לתערוכות','רעיון ברור, חלל מזמין ותכנון לפרטים.','/exhibition-design/','לביתנים ותערוכות'],
 ['ייעוץ אצלכם בחנות','מבט מקצועי על המקום הקיים ועל האפשרויות לשפר אותו.','#crmo-consultation-dialog','לתיאום ייעוץ']
 ].map((x,i)=>`<article>${icon(i)}<h3>${x[0]}</h3><p>${x[1]}</p><a href="${x[2]}" ${i===3?'data-book-consultation':''}>${x[3]} <span aria-hidden="true">←</span></a></article>`).join('')}</div><div class="service-how"><div><p class="service-eyebrow">dream. define. deliver.</p><h2>איך זה עובד</h2></div><ol>${[
 ['מקשיבים ומגדירים','מכירים את העסק, המקום, הקהל והתקציב.'],['מפתחים כיוון','מחברים את האתגר לרעיון ולשפה חזותית.'],['מתכננים לפרטים','מגבשים פריסה, חומרים ותכנון לייצור בהתאם להיקף הפרויקט.'],['מלווים ליישום','מעבירים את התכנון ותומכים ביישום בהתאם להיקף שסוכם.']
 ].map((x,i)=>`<li><span>0${i+1}</span><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ol></div>`;
 if(['/', '/index.html','/admin/','/admin/editor/'].includes(location.pathname)){
  let jumpOnLoad=location.hash==='#services';
  const insert=()=>{if(section.isConnected)return;const about=document.querySelector('#about');if(about){about.before(section);if(jumpOnLoad)requestAnimationFrame(()=>section.scrollIntoView({block:'start'}))}};
  for(const event of ['pointerdown','keydown','wheel','touchstart'])document.addEventListener(event,()=>{jumpOnLoad=false},{once:true,passive:true});
  insert();const obs=new MutationObserver(insert);obs.observe(document.querySelector('main')||document.body,{childList:true,subtree:true});
 }else if(location.pathname==='/store-design/'){
  const box=document.createElement('section');box.className='crmo-consultation';box.innerHTML='<div><p class="service-eyebrow">גם בלי להתחיל בעיצוב מלא</p><h2>מבט חדש על החנות שלכם.</h2><p>פגישת ייעוץ במקום: נבחן יחד את הכניסה, מסלול הקונים והתצוגה, ונדבר על כיווני השיפור.</p></div><button type="button" data-book-consultation>לתיאום ייעוץ בחנות ←</button>';document.querySelector('#work')?.before(box);
 }
 const modal=document.createElement('dialog');modal.id='crmo-consultation-dialog';modal.className='crmo-consultation-dialog';modal.setAttribute('aria-labelledby','consult-title');
 modal.innerHTML=`<button type="button" class="consult-close" aria-label="סגירה">×</button><p class="service-eyebrow">ייעוץ בחנות · בתיאום מראש</p><h2 id="consult-title">נפגשים אצלכם בחנות.</h2><p>בחרו משך פגישה והעדפה למועד. המועד יאושר רק לאחר בדיקת זמינות.</p><form id="crmo-consultation-form"><fieldset><legend>משך הייעוץ</legend><div class="consult-options"><label><input type="radio" name="duration" value="one" checked><strong>שעה ראשונה</strong><span>₪800 <small>+ מע״מ</small></span></label><label><input type="radio" name="duration" value="two"><strong>עד שעתיים</strong><span>₪1,200 <small>+ מע״מ</small></span></label></div></fieldset><p class="consult-note">מחיר בסיס לפני מע״מ · בת ים וגוש דן הקרוב. המחיר והנסיעה יאושרו לפני קביעת הפגישה; לאזורים אחרים תינתן הצעת נסיעה.</p><div class="consult-fields"><label>שם העסק<input name="business" maxlength="200" required autocomplete="organization"></label><label>כתובת החנות<input name="address" maxlength="300" required autocomplete="street-address"></label><label>תאריך מועדף<input name="date" type="date" required></label><label>שעה מועדפת<input name="time" type="time" required></label><label>איש קשר<input name="person" maxlength="150" required autocomplete="name"></label><label>טלפון<input name="phone" type="tel" inputmode="tel" maxlength="40" required autocomplete="tel"></label><label>דוא״ל<input name="email" type="email" maxlength="254" required autocomplete="email"></label></div><label class="consult-check"><input type="checkbox" name="outside">החנות מחוץ לבת ים וגוש דן הקרוב — נדרשת הצעת נסיעה</label><div class="consult-honeypot" aria-hidden="true"><label>אתר<input name="website" tabindex="-1" autocomplete="off"></label></div><button type="submit" class="consult-next">שליחת בקשת ייעוץ ←</button><p class="consult-note">נשתמש בפרטים כדי לחזור אליכם ולאשר זמינות ונסיעה. שליחת הבקשה אינה שומרת מועד ואינה מחייבת בתשלום. <a href="/#accessibility" target="_blank" rel="noopener">מדיניות הפרטיות</a></p></form><div id="crmo-consultation-status" role="status" hidden></div>`;
 document.body.append(modal);let opener;
 document.addEventListener('click',e=>{const btn=e.target.closest('[data-book-consultation]');if(btn){e.preventDefault();opener=btn;book()}});
 modal.querySelector('.consult-close').addEventListener('click',()=>modal.close());modal.addEventListener('close',()=>opener?.focus());
 const form=modal.querySelector('form'),status=modal.querySelector('#crmo-consultation-status'),submit=form.querySelector('[type="submit"]');
 let requestId=null,busy=false,done=false;
 const phone=form.elements.phone,date=form.elements.date;
 const localToday=new Date();date.min=[localToday.getFullYear(),String(localToday.getMonth()+1).padStart(2,'0'),String(localToday.getDate()).padStart(2,'0')].join('-');
 form.addEventListener('input',()=>{if(busy||done)return;requestId=null;phone.setCustomValidity('');date.setCustomValidity('');status.hidden=true;});
 modal.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||done)return;
  for(const name of ['business','address','person','phone','email'])form.elements[name].value=form.elements[name].value.trim();
  const digits=phone.value.replace(/\D/g,'');phone.setCustomValidity(/^[+0-9(). -]+$/.test(phone.value)&&digits.length>=8&&digits.length<=15?'':'יש להזין מספר טלפון תקין.');
  date.setCustomValidity(date.value&&date.value<date.min?'יש לבחור תאריך מהיום והלאה.':'');
  if(!form.reportValidity())return;
  const values=Object.fromEntries(new FormData(form));values.outside=form.elements.outside.checked;
  requestId||=crypto.randomUUID();
  const payload=window.CRMOConsultation.buildPayload(values,requestId,window.CRMOLeadOrigin?.()||{},location.pathname.startsWith('/admin')?'/':location.pathname);
  busy=true;submit.disabled=true;modal.querySelector('.consult-close').disabled=true;form.setAttribute('aria-busy','true');
  const locked=[...form.querySelectorAll('input')].map(el=>[el,el.disabled]);locked.forEach(([el])=>el.disabled=true);
  status.hidden=false;status.textContent='שולחים את בקשת הייעוץ…';
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);
  try{
   const result=await window.CRMOConsultation.send(payload,ctl.signal);
   done=true;form.reset();form.hidden=true;
   status.textContent='בקשת הייעוץ התקבלה. נחזור אליכם לתיאום הזמינות, הכתובת ועלות הנסיעה במידת הצורך. הפגישה עדיין לא נקבעה ולא בוצע חיוב.';
   status.setAttribute('tabindex','-1');status.focus();
   if(result.created&&!result.is_test){try{if(typeof window.gtag==='function')window.gtag('event','generate_lead',{lead_source:'consultation',transport_type:'beacon'});}catch{}}
  }catch(error){status.textContent=error.message==='rate_limited'?'נשלחו מספר פניות בזמן קצר. נסו שוב בעוד כמה דקות או חייגו 052-3346374.':'לא קיבלנו אישור שהבקשה נקלטה. הפרטים נשארו בטופס; אפשר לנסות שוב או לחייג 052-3346374.';}
  finally{clearTimeout(timer);busy=false;submit.disabled=false;modal.querySelector('.consult-close').disabled=false;locked.forEach(([el,disabled])=>el.disabled=disabled);form.removeAttribute('aria-busy');}
 });
})();
