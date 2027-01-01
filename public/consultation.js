/* Request-only consultation intake. No booking confirmation or payment integration. */
(()=>{'use strict';
 const clean=(v,max)=>String(v||'').trim().slice(0,max);
 function buildPayload(values,requestId,attribution={},source='/'){
  const duration=values.duration==='two'?'עד שעתיים':'שעה ראשונה';
  return {p_request_id:requestId,p_attribution:attribution,p_business:clean(values.business,200),p_sector:'קמעונאות / מסחר',p_service:'ייעוץ בחנות',p_person:clean(values.person,150),p_phone:clean(values.phone,40),p_email:clean(values.email,254),p_message:[
   'בקשת ייעוץ בחנות — אינה אישור מועד או התחייבות לתשלום',
   'משך מבוקש: '+duration,'כתובת: '+clean(values.address,300),
   'מועד מועדף בלבד: '+clean(values.date,10)+' '+clean(values.time,5),
   values.outside?'מחוץ לבת ים וגוש דן הקרוב — נדרשת הצעת נסיעה':'בת ים / גוש דן הקרוב — יש לאשר אזור ונסיעה',
   'המחיר, הנסיעה והזמינות יאושרו לפני קביעת פגישה. לא נגבה תשלום בטופס.'
  ].join('\n'),p_source_path:source,p_website:clean(values.website,200)};
 }
 async function send(payload,signal){
  const c=window.CRMO_CONFIG;
  if(!c?.url||!c?.anonKey)throw Error('unavailable');
  const response=await fetch(c.url+'/rest/v1/rpc/crmo_submit_contact_lead',{method:'POST',headers:{apikey:c.anonKey,'Content-Type':'application/json'},body:JSON.stringify(payload),signal});
  const result=await response.json();
  if(!response.ok||result?.ok!==true||result.lead_id!==payload.p_request_id)throw Error(result?.code==='rate_limited'?'rate_limited':'not_received');
  return result;
 }
 window.CRMOConsultation=Object.freeze({buildPayload,send});
})();
