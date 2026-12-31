// Keep only whitelisted ad fields within this visit. Never send form fields to tags.
(() => {
 const key='crmo-ad-visit-v1', params=new URLSearchParams(location.search), now=Date.now();
 const fields=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','keyword','campaignid','adgroupid','creative','matchtype','device','network','loc_physical_ms','gclid','wbraid','gbraid'];
 const incoming={};
 for(const field of fields){
  const val=params.get(field)?.trim();
  if(val && val.length<=180 && !/[<>@{}\u0000-\u001f]/.test(val))incoming[field]=val;
 }
 let previous,ref='';
 try{previous=JSON.parse(sessionStorage.getItem(key)||'null')}catch{}
 try{const url=new URL(document.referrer);if(!/(^|\.)crmo\.co\.il$/.test(url.hostname))ref=url.hostname}catch{}
 const fresh=previous?.data && now-previous.at>=0 && now-previous.at<1800000;
 const data=fresh && !Object.keys(incoming).length&&!ref ? previous.data : {...incoming,landing:location.pathname};
 if(ref)data.referrer=ref;
 if(!data.utm_source&&(data.gclid||data.wbraid||data.gbraid))data.utm_source='google';
 try{sessionStorage.setItem(key,JSON.stringify({at:now,data}))}catch{}
 window.CRMOLeadOrigin=()=>({...data});
})();
