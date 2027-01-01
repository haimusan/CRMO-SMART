/* Select a case only for the current tile, including when navigating within the lightbox. */
(()=>{
 const pages={
 'pos-sub-4-roastelier-20261024':'/projects/roastelier/',
 'exhibition-nescafe-20261026':'/projects/roastelier/#festival',
 'pos-counter-roastelier-single-20261028':'/projects/roastelier/#counter',
 'intro-huggies-babyland-2023':'/babyland_2023/',
 'gallery-7-tile-02':'/babyland_2023/',
 'gallery-4-tile-02':'/projects/joystick-plus/',
 'intro-vodka-berlin-2013':'/projects/vodka-berlin/',
 'vodka-berlin-product-design':'/projects/vodka-berlin/',
 'branding-ariel-bakeries':'/projects/ariel-bakeries/',
 'retail-pos-11':'/projects/ariel-bakeries/',
 'retail-pos-10':'/projects/bonjour/',
 'gallery-8-tile-02':'/projects/lindor/',
 'lindor-product-design':'/projects/lindor/'
 };
 const known=new Set('ahava-ein-bokek ahava-installation ariel-bakeries arlin-sweet-ice-2022 bonjour campanion huggies joystick-plus kotex lindor mn-optometry nicole nuts-factory vodka-berlin'.split(' '));
 window.CRMOStoryFor=tile=>{
  if(!tile)return '';
  if(Object.hasOwn(pages,tile.tileId))return pages[tile.tileId];
  try{
   const u=new URL(tile.overlay?.link||'',location.origin);
   const slug=u.pathname.split('/')[2];
   if(u.origin===location.origin&&u.pathname==='/projects/'+slug+'/'&&known.has(slug))return u.pathname+u.hash;
  }catch{}
  return '';
 };
})();