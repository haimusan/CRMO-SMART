/* Shared public contact shortcut. No widget, tracking or third-party script. */
(() => {
  'use strict';
  if (document.getElementById('crmo-whatsapp-float')) return;
  const style = document.createElement('style');
  style.id = 'crmo-whatsapp-float-style';
  style.textContent = `
    #crmo-whatsapp-float{position:fixed;left:calc(20px + env(safe-area-inset-left,0px));bottom:calc(24px + env(safe-area-inset-bottom,0px));z-index:10000;display:flex;align-items:center;justify-content:center;width:52px;height:52px;box-sizing:border-box;border:1px solid #fff;border-radius:50%;background:#087a42;color:#fff;box-shadow:0 3px 12px #0003;text-decoration:none;padding:12px}
    #crmo-whatsapp-float svg{display:block;width:100%;height:100%;fill:currentColor}
    #crmo-whatsapp-float:hover{background:#065f33}
    #crmo-whatsapp-float:focus-visible{outline:3px solid #111;outline-offset:4px;box-shadow:0 0 0 4px #fff}
    body.lightbox-open #crmo-whatsapp-float,body.crmo-menu-open #crmo-whatsapp-float{visibility:hidden}
    @media(max-width:900px){#crmo-whatsapp-float{width:48px;height:48px;padding:11px;left:calc(16px + env(safe-area-inset-left,0px));bottom:calc(20px + env(safe-area-inset-bottom,0px))}}
    @media(max-width:860px){body:has(nav.bar:not(.away) a.wa) #crmo-whatsapp-float{display:none}}
    @media print{#crmo-whatsapp-float{display:none}}
  `;
  document.head.append(style);
  const link = document.createElement('a');
  link.id = 'crmo-whatsapp-float';
  // Verified against the published contact section. Standalone project pages
  // have no contact section; they use the same existing studio destination.
  link.href = 'https://wa.me/972523346374';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', 'שליחת הודעה לסטודיו בוואטסאפ (נפתח בחלון חדש)');
  link.title = 'דברו איתנו בוואטסאפ';
  link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.52 3.48A11.88 11.88 0 0 0 12.05 0C5.47 0 .11 5.35.1 11.93c0 2.1.55 4.15 1.6 5.96L0 24l6.27-1.64a11.9 11.9 0 0 0 5.77 1.47h.01c6.58 0 11.94-5.35 11.95-11.93a11.86 11.86 0 0 0-3.48-8.42ZM12.05 21.8a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.72.97.99-3.63-.24-.37a9.86 9.86 0 0 1-1.52-5.25c0-5.47 4.45-9.92 9.93-9.92a9.86 9.86 0 0 1 7.02 2.91A9.85 9.85 0 0 1 22 11.9c0 5.47-4.46 9.91-9.95 9.91Zm5.44-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.06 2.89 1.21 3.09c.15.2 2.1 3.21 5.09 4.5.71.3 1.26.48 1.69.62.71.23 1.35.2 1.86.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>';
  document.body.append(link);
  let placementPending = false;
  const placeAboveFooter = () => {
    placementPending = false;
    link.style.removeProperty('bottom');
    const box = link.getBoundingClientRect();
    if (!box.width) return;
    let top = box.top;
    for (const footer of document.querySelectorAll('footer,.crmo3047-footer,.crmo3047-legal')) {
      const rect = footer.getBoundingClientRect();
      if (rect.width && rect.height && rect.top < box.bottom + 12 && rect.bottom > box.top && rect.left < box.right + 8 && rect.right > box.left - 8)
        top = Math.min(top, rect.top - box.height - 12);
    }
    // Move clear of visible controls, including the lead form and the thank-you CTA.
    const floor = Math.max(16, innerHeight - box.bottom);
    const controls = Array.from(document.querySelectorAll('form input, form textarea, form select, form button, form label, #services :is(h2,h3,p,a,svg,li), #lead p, #lead h2, a.btn, a.pill, summary, footer a, .crmo3047-footer a, .crmo3047-legal a'))
      .map(el => el.getBoundingClientRect())
      .filter(r => r.height && r.width && r.left < box.right + 6 && r.right > box.left - 6 && r.bottom > 0 && r.top < innerHeight)
      .sort((a,b) => b.top - a.top);
    const available = start => {
      let y = start;
      for (const rect of controls) {
        if (rect.top < y + box.height + 6 && rect.bottom > y - 6) y = rect.top - box.height - 6;
      }
      return y;
    };
    top = available(top);
    if (top < floor) top = available(box.top);
    if (top < floor) top = floor;
    if (top < box.top) link.style.bottom = `${innerHeight - Math.max(16, top) - box.height}px`;
  };
  const schedulePlacement = () => {
    if (!placementPending) { placementPending = true; requestAnimationFrame(placeAboveFooter); }
  };
  addEventListener('scroll', schedulePlacement, {passive:true});
  addEventListener('resize', schedulePlacement, {passive:true});
  const syncDestination = () => {
    const contactLink = document.querySelector('#waLink[href^="https://wa.me/972523346374"],a.btn.wa[href^="https://wa.me/972523346374"],.crmo3047-contact-phone a[href^="https://wa.me/"]');
    if (contactLink && link.href !== contactLink.href) link.href = contactLink.href;
    schedulePlacement();
  };
  const bar = document.querySelector('nav.bar');
  if (bar) new MutationObserver(schedulePlacement).observe(bar, {attributes:true,attributeFilter:['class']});
  syncDestination();
  // Content is hydrated/replaced asynchronously. Keep the existing contact
  // destination authoritative without fetching a second dataset.
  new MutationObserver(syncDestination).observe(document.body, {childList:true,subtree:true});
})();
