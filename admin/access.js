// Dedicated owner entry. No project secrets, analytics or public login callbacks.
(() => {
 'use strict';
 const $=id=>document.getElementById(id), cfg=window.CRMO_CONFIG;
 const tell=s=>$('admin-status').textContent=s;
 const url=new URL(location.href), code=url.searchParams.get('code');
 const invalid=url.searchParams.has('error')||/access_token=|error=/.test(url.hash);
 if(url.search||url.hash)history.replaceState(null,'','/admin/');
 if(!cfg||!window.supabase){tell('לא ניתן לטעון את שירות הכניסה. נסו לרענן את העמוד.');return;}
 $('version').textContent='CRMO_v'+cfg.release;
 const client=supabase.createClient(cfg.url,cfg.anonKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 const redirectTo=new URL('/admin/',location.origin).href;
 let owner=null,opening=false,busy=false,recoveryUser=null;
 function view(id,message=''){
   for(const f of ['login','recover','change'])$(f).hidden=id!==f;
   $('title').textContent=id==='recover'?'שחזור סיסמה':id==='change'?'בחירת סיסמה חדשה':'כניסה לניהול האתר';
   $('exit').hidden=!owner&&!recoveryUser;
   tell(message);
 }
 async function out(){
   owner=null;recoveryUser=null;
   const {error}=await client.auth.signOut({scope:'local'});
   if(error){$('exit').hidden=false;tell('ההתנתקות לא הושלמה. בדקו את החיבור ונסו שוב.');return;}
   location.replace('/admin/');
 }
 async function verify(){
   const verified=await client.auth.getUser();
   const user=verified.data?.user;
   if(verified.error||!user?.id||!user.email_confirmed_at)return null;
   const role=await client.from('crmo_user_roles').select('role').eq('user_id',user.id).maybeSingle();
   if(role.error||role.data?.role!=='owner')return null;
   const session=(await client.auth.getSession()).data?.session;
   return session?.user.id===user.id?session:null;
 }
 const sprintURL='https://sprint.crmo.co.il/';
 async function openSprint({newTab=true}={}){
  // Open synchronously while handling the click: browsers block popups opened after an async SSO call.
  const tab=newTab?window.open('about:blank','_blank'):null;
  if(newTab&&!tab){window.CRMOAuthModal?.showFeedback('הדפדפן חסם פתיחת טאב. אפשר פתיחת חלונות עבור CRMO ונסה שוב.','error');return false;}
  if(tab)tab.opener=null;
  const navigate=()=>{if(tab)tab.location.replace(sprintURL);else location.replace(sprintURL);return true;};
  const fail=message=>{if(tab&&!tab.closed)tab.close();window.CRMOAuthModal?.showFeedback(message,'error');return false;};
  // Visitors and future client accounts see SPRINT's dedicated three-field sign-in.
  if(!owner)return navigate();
  const verified=await client.auth.getUser();
  if(verified.error||verified.data?.user?.id!==owner?.user?.id){return navigate();}
  const current=await client.auth.getSession(),accessToken=current.data?.session?.access_token;
  if(current.error||!accessToken||current.data.session.user?.id!==verified.data.user.id)return navigate();
  try{
   const response=await fetch(sprintURL+'api/sso',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({access_token:accessToken})});
   if(!response.ok){let message='לא ניתן לפתוח את SPRINT. בדוק את החיבור ונסה שוב.';try{message=(await response.json()).error||message;}catch{}return fail(message);}
   return navigate();
  }catch(_){return fail('החיבור ל־SPRINT לא הושלם. בדוק את חיבור האינטרנט ונסה שוב.');}
 }
 async function enter(reset=false){
   const verified=await verify();
   if(!verified){
     await client.auth.signOut({scope:'local'});
     view('login','אין אפשרות להיכנס עם החשבון הזה.');return;
   }
   if(reset){recoveryUser=verified.user.id;view('change');return;}
   if(opening)return;
   owner=verified;opening=true;view(null,'טוענים את סביבת הניהול…');
   window.CRMOAuthBridge=Object.freeze({
     ready:Promise.resolve(),isLoggedIn:()=>!!owner,canManage:()=>!!owner,getRole:()=>owner?'owner':'viewer',
     openSprint,getSupabaseClient:()=>client,dispose:()=>client.auth.stopAutoRefresh()
   });
   const loader=document.createElement('script');
   loader.src='/public/admin-loader.js?v='+cfg.release;
   loader.onerror=()=>tell('טעינת מערכת הניהול נכשלה. נסו לרענן את העמוד.');
   document.body.append(loader);
 }
 async function run(fn){
   if(busy)return;
   busy=true;const buttons=[...document.querySelectorAll('main button')];buttons.forEach(b=>b.disabled=true);
   try{await fn()}catch{view('login','החיבור לא הושלם. נסו שוב.')}finally{busy=false;buttons.forEach(b=>b.disabled=false)}
 }
 $('forgot').onclick=()=>{$('address').value=$('email').value;$('password').value='';view('recover','פתחו את קישור השחזור באותו דפדפן שבו ביקשתם אותו.');$('address').focus()};
 $('back').onclick=()=>view('login');
 $('exit').onclick=()=>run(out);
 $('login').onsubmit=e=>{e.preventDefault();void run(async()=>{
   tell('בודקים את פרטי הכניסה…');
   const input={email:$('email').value.trim(),password:$('password').value};$('password').value='';
   const result=await client.auth.signInWithPassword(input);
   if(result.error||!result.data?.session){tell('הכניסה לא הושלמה. בדקו את פרטי הכניסה ונסו שוב.');return;}
   await enter();
 })};
 $('recover').onsubmit=e=>{e.preventDefault();void run(async()=>{
   const email=$('address').value.trim();
   const result=await client.auth.resetPasswordForEmail(email,{redirectTo});
   if(result.error?.status===429||result.error?.status>=500){tell('לא ניתן לשלוח כרגע. נסו שוב מאוחר יותר.');return}
   $('address').value='';view('login','אם החשבון מתאים, יישלח קישור לדוא״ל. יש לפתוח אותו בדפדפן הזה.');
 })};
 $('change').onsubmit=e=>{e.preventDefault();void run(async()=>{
   if(!recoveryUser||$('change').hidden)return;
   const password=$('newpass').value;
   if(password.length<12||password!==$('repeat').value){tell('בדקו ששתי הסיסמאות זהות ובאורך הנדרש.');return}
   const current=await verify();
   if(!current||current.user.id!==recoveryUser){await out();return}
   const res=await client.auth.updateUser({password});
   $('change').reset();
   if(res.error){tell('עדכון הסיסמה לא הושלם. נסו סיסמה אחרת או בקשו קישור חדש.');return}
   await out();
 })};
 void run(async()=>{
   if(invalid){view('login','הקישור אינו תקף. בקשו קישור שחזור חדש.');return;}
   if(code){
     const res=await client.auth.exchangeCodeForSession(code);
     if(res.error||!res.data?.session||!['recovery','PASSWORD_RECOVERY'].includes(res.data.redirectType)){
       if(res.data?.session)await client.auth.signOut({scope:'local'});
       view('login','קישור השחזור פג או שנפתח בדפדפן אחר. בקשו קישור חדש.');return
     }
     await enter(true);return;
   }
   const existing=await client.auth.getSession();
   if(existing.data?.session)await enter();else view('login');
 });
})();
