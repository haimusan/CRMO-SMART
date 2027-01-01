/* Approved public services and request-only consultation. */
(()=>{'use strict';
const drawings=[
  // Shopfront with glazed entrance, hanging rail and two display plinths.
  ['M8 29 69 18 91 28 30 40Z M8 29v48l22 11 61-13V28M30 40v48M8 42l22 11 61-13M14 45v29l10 5V50M37 52v29l47-10V42M62 47v28M67 46v28M71 58v7M41 70l16-4v10M46 68v-7h7v6M76 54l5-6M76 61l5-6',
   'M30 40 91 28v12L30 53Z','M38 44 57 40M38 47l11-2'],
  // Island kiosk, floating fascia, point of sale and display shelves.
  ['M6 65 54 78l40-19v12L54 91 6 77ZM54 78v13M6 65l19-9M74 54l20 5M18 61V27m8 31V29m58-3v29M14 24 54 34l34-14-39-9Z M14 24v9l40 10 34-14v-9M54 34v9M31 59l25 6 19-9-25-6Z M31 59v8l25 6 19-9v-8M56 65v8M41 54v-9l10 2v8M45 56l10 2M70 40v11M65 42v10M77 37v15',
   'M14 24 54 34l34-14v9L54 43 14 33Z','M26 30l15 4M58 36l12-5'],
  // Trade stand with cantilevered header, tall back wall and central welcome desk.
  ['M5 72 57 89 96 68 43 53Z M12 68V23L46 9 90 21v48M46 9v46M18 64V32l22-9v29l-22 12M23 54l11-13m-3 11 6-7M86 66V34L46 23M12 23l47 13 31-15M59 36v10l31-15M12 33l47 13M77 38v23L54 55V45M38 66l13-7 19 5-14 8Z M38 66v8l18 6 14-8v-8M56 72v8M15 33v35M59 47v10',
   'M12 23 59 36 90 21v10L59 46 12 33Z','M22 30l16 4M64 38l10-5'],
  // Store survey plan, pencil and dimension ticks.
  ['M12 26 60 12l29 17-48 15ZM12 26v44l29 19 48-14V29M41 44v45M19 37v29l15 10M19 52l14 9M48 52l16-5m-16 5v24l11-3M78 57v11l-9 3M46 25l9 5 12-3M11 16l46-13M12 11l-2 10M58 0l-2 9M59 70l4-12 24-24 7 7-24 24Z M63 58l7 7M82 39l7 7',
   'M63 58 87 34l7 7-24 24Z','M68 58l18-18']
 ];
 const icon=i=>{const [lines,face,mark]=drawings[i];return `<svg viewBox="0 -3 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${lines}"/><path d="${face}" fill="var(--service-red)" stroke="var(--service-red)"/><path d="${mark}" stroke="white" stroke-width="1.4"/></svg>`};
  function book(){document.querySelector('#crmo-consultation-dialog')?.showModal()}
 const section=document.createElement('section');section.className='crmo-services crmo3047-about-section';section.id='services';
 section.innerHTML=`<div class="service-heading crmo3047-about-inner"><h2 class="crmo3047-about-title">השירותים שלנו</h2><p class="crmo3047-about-text">אנחנו מתכננים חנויות, דוכנים וביתנים ומייעצים לעסקים שרוצים לשפר חלל קיים.</p></div><div class="service-grid">${[
 ['חנויות וחללים מסחריים','מתכננים את הדרך מהכניסה לחנות ועד למדף ולקופה.','/stores/','לפרויקטים של חנויות'],
 ['דוכנים ופופ־אפים','משלבים תצוגה, אחסון ושירות בשטח מצומצם.','/kiosks/','לפרויקטים של דוכנים'],
 ['ביתנים לתערוכות','מתכננים מקום להדגמות, להתנסות ולשיחה עם מבקרים.','/exhibitions/','לפרויקטים בתערוכות'],
 ['ייעוץ אצלכם בחנות','בוחנים יחד את החנות ומזהים מה כדאי לשנות.','/consultation/','לתיאום ייעוץ']
 ].map((x,i)=>`<article>${icon(i)}<h3>${x[0]}</h3><p>${x[1]}</p><a href="${x[2]}" target="_blank" rel="noopener" aria-label="${x[3]} (נפתח בלשונית חדשה)">${x[3]}</a></article>`).join('')}</div><div class="service-how"><div><h2 class="crmo3047-about-title">איך אנחנו עובדים</h2></div><ol>${[
 ['מקשיבים ומגדירים','מכירים את העסק, המקום, הקהל והתקציב.'],['מפתחים כיוון','מציעים רעיון וממחישים אותו בסקיצות ובהדמיות.'],['מתכננים לפרטים','בוחרים חומרים ומכינים שרטוטים לייצור.'],['מלווים את הביצוע','עוברים על התכניות עם היצרנים ועונים על שאלות מהשטח.']
 ].map((x,i)=>`<li><span>0${i+1}</span><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ol></div>`;
 if(['/', '/index.html','/admin/','/admin/editor/'].includes(location.pathname)){
  const initialTarget=location.hash.slice(1);
  let jumpOnLoad=initialTarget!=='' && [...document.querySelectorAll('header nav a')].some(a=>a.hash==='#'+initialTarget);
  function positionTarget(){
   if(!jumpOnLoad || location.hash.slice(1)!==initialTarget)return;
   document.getElementById(initialTarget)?.scrollIntoView({block:'start',behavior:'instant'});
  }
  document.fonts?.ready.then(positionTarget);
  window.addEventListener('load',positionTarget,{once:true});
  const insert=()=>{
   if(location.hash==='#mall-kiosks'&&document.getElementById('kiosks')){
    history.replaceState(history.state,'',location.pathname+location.search+'#kiosks');
    requestAnimationFrame(()=>document.getElementById('kiosks')?.scrollIntoView());
   }
   if(section.isConnected)return;const about=document.querySelector('#about');if(about){about.after(section);if(jumpOnLoad){
     // Content sync restores the old viewport on its first animation frame.
     // Apply the requested anchor once, after that restoration, unless the visitor has moved.
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
      positionTarget();
      jumpOnLoad=false;
     }));
    }}};
  for(const event of ['pointerdown','keydown','wheel','touchstart'])document.addEventListener(event,()=>{jumpOnLoad=false},{once:true,passive:true});
  insert();const obs=new MutationObserver(insert);obs.observe(document.querySelector('main')||document.body,{childList:true,subtree:true});
 }else if(location.pathname==='/store-design/'){
  const box=document.createElement('section');box.className='crmo-consultation';box.innerHTML='<div><p class="service-eyebrow">גם בלי להתחיל בעיצוב מלא</p><h2>מבט חדש על החנות שלכם.</h2><p>פגישת ייעוץ במקום: נבחן יחד את הכניסה, מסלול הקונים והתצוגה, ונדבר על כיווני השיפור.</p></div><button type="button" data-book-consultation>לתיאום ייעוץ בחנות ←</button>';document.querySelector('#work')?.before(box);
 }
 const standalone=document.getElementById('consultation-page');
 const modal=document.createElement(standalone?'section':'dialog');modal.id='crmo-consultation-dialog';modal.className='crmo-consultation-dialog';modal.setAttribute('aria-labelledby','consult-title');
 modal.innerHTML=`<button type="button" class="consult-close" aria-label="סגירה">×</button><p class="service-eyebrow">ייעוץ בחנות · בתיאום מראש</p><h2 id="consult-title">נפגשים אצלכם בחנות.</h2><p>בחרו משך פגישה והעדפה למועד. המועד יאושר רק לאחר בדיקת זמינות.</p><form id="crmo-consultation-form"><fieldset><legend>משך הייעוץ</legend><div class="consult-options"><label><input type="radio" name="duration" value="one" checked><strong>שעה ראשונה</strong><span>₪800 <small>+ מע״מ</small></span></label><label><input type="radio" name="duration" value="two"><strong>עד שעתיים</strong><span>₪1,200 <small>+ מע״מ</small></span></label></div></fieldset><p class="consult-note">מחיר בסיס לפני מע״מ · בת ים וגוש דן הקרוב. המחיר והנסיעה יאושרו לפני קביעת הפגישה; לאזורים אחרים תינתן הצעת נסיעה.</p><div class="consult-fields"><label>שם העסק<input name="business" maxlength="200" required autocomplete="organization"></label><label>כתובת החנות<input name="address" maxlength="300" required autocomplete="street-address"></label><label>תאריך מועדף<input name="date" type="date" required></label><label>שעה מועדפת<input name="time" type="time" required></label><label>איש קשר<input name="person" maxlength="150" required autocomplete="name"></label><label>טלפון<input name="phone" type="tel" inputmode="tel" maxlength="40" required autocomplete="tel"></label><label>דוא״ל<input name="email" type="email" maxlength="254" required autocomplete="email"></label></div><label class="consult-check"><input type="checkbox" name="outside">החנות מחוץ לבת ים וגוש דן הקרוב — נדרשת הצעת נסיעה</label><div class="consult-honeypot" aria-hidden="true"><label>אתר<input name="website" tabindex="-1" autocomplete="off"></label></div><button type="submit" class="consult-next">שליחת בקשת ייעוץ ←</button><p class="consult-note">נשתמש בפרטים כדי לחזור אליכם ולאשר זמינות ונסיעה. שליחת הבקשה אינה שומרת מועד ואינה מחייבת בתשלום. <a href="/#accessibility" target="_blank" rel="noopener">מדיניות הפרטיות</a></p></form><div id="crmo-consultation-status" role="status" hidden></div>`;
 if(standalone){
  modal.classList.add('consult-page');
  modal.querySelector('.consult-close').remove();
  const title=modal.querySelector('h2'),h1=document.createElement('h1');
  h1.id=title.id;h1.textContent='תיאום ייעוץ בחנות';title.replaceWith(h1);
  standalone.replaceChildren(modal);
 }else document.body.append(modal);
 if(!standalone){let opener;
 document.addEventListener('click',e=>{const btn=e.target.closest('[data-book-consultation]');if(btn){e.preventDefault();opener=btn;book()}});
 modal.querySelector('.consult-close').addEventListener('click',()=>modal.close());modal.addEventListener('close',()=>opener?.focus());
 }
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
  busy=true;submit.disabled=true;if(!standalone)modal.querySelector('.consult-close').disabled=true;form.setAttribute('aria-busy','true');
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
  finally{clearTimeout(timer);busy=false;submit.disabled=false;if(!standalone)modal.querySelector('.consult-close').disabled=false;locked.forEach(([el,disabled])=>el.disabled=disabled);form.removeAttribute('aria-busy');}
 });
})();
