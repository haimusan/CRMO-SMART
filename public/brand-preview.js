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
 function mount(card, tile, galleries) {
  const article = card.querySelector('.crmo3045-tile');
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
 window.CRMOBrandPreview = Object.freeze({collect,mount});
})();
