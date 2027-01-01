/* Compact view of the same public content row and preview selector as home. */
(()=>{'use strict';const host=document.querySelector('[data-landing-brands]');if(!host)return;
 const c=window.CRMO_CONFIG;const q=new URLSearchParams({select:'payload',key:'eq.'+c.contentRow});
 fetch(c.url+'/rest/v1/'+c.table+'?'+q,{headers:{apikey:c.anonKey}}).then(r=>{if(!r.ok)throw Error('brands');return r.json();}).then(rows=>{
 const p=rows[0]?.payload, mobile=matchMedia('(max-width:900px)').matches,manager=p?.site?.ui?.galleryManager?.items||{};
 const galleries=(p?.galleries||[]).filter(g=>{const m=manager[g.galleryId]||{};return g.meta?.visible!==false&&g.meta?.published!==false&&g.meta?.unpublished!==true&&m.visible!==false&&(mobile?m.visibleMobile!==false:m.visibleDesktop!==false);});
 const brands=galleries.find(g=>g.galleryId==='our-brands');if(!brands)return;
 const fragment=document.createDocumentFragment();
 for(const tile of brands.tiles||[]){if(tile.isVisible===false)continue;const logo=(tile.media||[]).find(m=>m.src&&m.isVisible!==false&&m.isEnabled!==false);if(!logo)continue;
 const name=tile.meta?.brand||tile.overlay?.title;if(!name)continue;
 const item=document.createElement('details');item.className='landing-brand';const summary=document.createElement('summary');summary.setAttribute('aria-label',name+' — עבודות המותג');const img=new Image();img.src=logo.src;img.alt=name;img.loading='lazy';img.width=120;img.height=60;summary.append(img);window.CRMOBrandPreview.fitLogo(img);item.append(summary);
 const preview=document.createElement('div');preview.className='landing-brand-previews';item.append(preview);let loaded=false;
 function load(){if(loaded)return;loaded=true;const works=window.CRMOBrandPreview.collect(galleries,tile);if(!works.length){preview.textContent='אין תצוגה מקדימה למותג';return;}for(const work of works){const image=new Image();image.src=work.src;image.alt=work.title;image.loading='lazy';image.width=150;image.height=85;preview.append(image);}}
 let hoverOpened=false;item.addEventListener('toggle',()=>{if(item.open)load();});summary.addEventListener('focus',load);item.addEventListener('pointerenter',e=>{load();if(e.pointerType==='mouse'&&!item.open){hoverOpened=true;item.open=true;}});item.addEventListener('pointerleave',()=>{if(hoverOpened){item.open=false;hoverOpened=false;}});summary.addEventListener('click',e=>{if(hoverOpened){e.preventDefault();item.open=true;}hoverOpened=false;});fragment.append(item);
 }
 host.replaceChildren(fragment);
 }).catch(()=>{host.setAttribute('aria-label','לא ניתן לטעון את רשימת המותגים כרגע');});
})();
