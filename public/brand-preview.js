/* Brand previews use only existing, visible, exact-brand project media. */
(() => {
 'use strict';
 const key = value => String(value || '').normalize('NFC').trim().toLocaleLowerCase('he');
 function collect(galleries, brandTile) {
  const brand = key(brandTile?.meta?.brand);
  if (!brand || brandTile?.brandConfig?.enableLightbox === false) return [];
  const out = [], seen = new Set();
  for (const gallery of galleries || []) {
   if (gallery.meta?.visible === false || gallery.meta?.published === false || gallery.meta?.unpublished === true) continue;
   if (['our-brands','brands','brands-gallery'].includes(gallery.galleryId)) continue;
   for (const tile of gallery.tiles || []) {
    if (tile.isVisible === false || key(tile.meta?.brand) !== brand) continue;
    const media = (tile.media || []).find(m => m.src && m.isVisible !== false && m.isEnabled !== false && !/^(video)/.test(m.type || '') && !/\.(mp4|webm)([?#]|$)/i.test(m.src));
    if (!media || seen.has(media.src)) continue;
    seen.add(media.src);out.push({src:media.src,title:tile.overlay?.title || tile.meta.brand});
    if (out.length === 4) return out;
   }
  }
  return out;
 }

 const logoFrames={"/assets/brands/huggies-green-6c5a2c2b.webp":{"width":500,"height":136,"box":[27,22,425,97]},"/assets/brands/kotex-956c56f5.webp":{"width":1440,"height":1440,"box":[96,542,1249,358]},"/assets/brands/coca-cola.svg":{"width":615.08,"height":192.94,"box":[0,0,615.08,192.94]},"/assets/brands/adidas.svg":{"width":725.0,"height":500.0,"box":[0,0,725.0,500.0]},"/assets/portfolio/web-optimized/699c849b428e60281e691811.webp":{"width":1001,"height":1001,"box":[293,293,414,414]},"/assets/brands/sony.svg":{"width":24.0,"height":24.0,"box":[0,0,24.0,24.0]},"/assets/brands/hp.svg":{"width":24.0,"height":24.0,"box":[0,0,24.0,24.0]},"/assets/brands/colgate.svg":{"width":1000.0,"height":253.087,"box":[0,0,1000.0,253.087]},"/assets/brands/kleenex-blue-b6acd80d.webp":{"width":1300,"height":480,"box":[40,43,1207,419]},"/assets/portfolio/web-optimized/f5e0164d43ee9299ab19ff6d.webp":{"width":2306,"height":548,"box":[0,0,2306,548]},"/assets/brands/carlsberg.svg":{"width":805.792,"height":328.48,"box":[0,0,805.792,328.48]},"/assets/brands/chivas-regal-dark.svg":{"width":1377.0,"height":200.0,"box":[0,0,1377.0,200.0]},"/assets/brands/nestle.svg":{"width":300.0,"height":82.413406,"box":[0,0,300.0,82.413406]},"/assets/brands/the-glenlivet.svg":{"width":190.0,"height":190.0,"box":[0,0,190.0,190.0]},"/assets/brands/m-and-ms.svg":{"width":1000.0,"height":327.08398,"box":[0,0,1000.0,327.08398]},"/assets/brands/knorr.svg":{"width":105.83333,"height":87.981758,"box":[0,0,105.83333,87.981758]},"/assets/portfolio/web-optimized/debf76a7a3dbe9c0a759f6a5.webp":{"width":700,"height":700,"box":[8,274,684,152]},"/assets/brands/mustela-bc224512.webp":{"width":700,"height":700,"box":[37,242,626,216]}};
 function fitLogo(img){
  if(!img||img.tagName!=='IMG'||!img.parentNode)return;
  const src=img.getAttribute('src');let spec;try{spec=logoFrames[new URL(src,location.href).pathname];}catch{return;}
  if(!spec)return;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox',spec.box.join(' '));svg.setAttribute('preserveAspectRatio','xMidYMid meet');svg.setAttribute('class',(img.className||'')+' crmo-optical-logo');svg.setAttribute('role','img');svg.setAttribute('aria-label',img.alt||'');
  const graphic=document.createElementNS(ns,'image');graphic.setAttribute('href',src);graphic.setAttribute('width',String(spec.width));graphic.setAttribute('height',String(spec.height));svg.append(graphic);img.replaceWith(svg);return svg;
 }

 function mount(card, tile, galleries) {
  const article = card.querySelector('.crmo3045-tile');
  fitLogo(article?.querySelector('img.crmo3045-tile-media'));
  const open = article?.querySelector('.crmo-card-open');
  if (!article || !open) return;
  const works = collect(galleries,tile);
  if (!works.length) return;
  card.classList.add('crmo-brand-preview-card');
  const preview = document.createElement('span');
  preview.className = 'crmo-brand-mini-grid';preview.setAttribute('aria-hidden','true');
  preview.dataset.count = String(works.length);
  let loaded = false;
  const load = () => {
   if (loaded) return;loaded = true;
   for (const work of works) {
    const img = document.createElement('img');img.src = work.src;img.alt = '';img.loading = 'lazy';img.decoding = 'async';img.width = 160;img.height = 90;
    preview.append(img);
   }
  };
  article.append(preview);
  open.setAttribute('aria-label',`${tile.meta.brand} — צפייה בפרויקטי המותג`);
  article.addEventListener('pointerenter',load,{once:true});open.addEventListener('focus',load,{once:true});
  // Touch users see the same previews directly; the first tap still opens work.
  const touch = matchMedia('(hover: none), (max-width: 900px)');
  if (touch.matches) {
   const observer = new IntersectionObserver(entries => {if(entries.some(e=>e.isIntersecting)){load();observer.disconnect();}},{rootMargin:'100px'});
   observer.observe(article);
  }
 }
 window.CRMOBrandPreview = Object.freeze({collect,mount,fitLogo});
})();
