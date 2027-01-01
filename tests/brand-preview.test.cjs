const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const context={window:{}};vm.runInNewContext(fs.readFileSync('public/brand-preview.js','utf8'),context);
const collect=context.window.CRMOBrandPreview.collect;
const brand={meta:{brand:'Kotex'},brandConfig:{enableLightbox:true}};
const tile=(brand,src,extras={})=>({meta:{brand},media:[{src}],...extras});
test('optical framing preserves authentic source and accessible name; unknown assets untouched',()=>{
 const make=tag=>({tagName:tag,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(x){this.children.push(x)}});
 const c={window:{},URL,location:{href:'https://www.crmo.co.il/'},document:{createElementNS:(ns,tag)=>make(tag)}};
 vm.runInNewContext(fs.readFileSync('public/brand-preview.js','utf8'),c);
 let replacement;const src='/assets/brands/kotex-956c56f5.webp';
 const img={tagName:'IMG',parentNode:{},className:'logo',alt:'Kotex',getAttribute:()=>src,replaceWith:x=>replacement=x};
 c.window.CRMOBrandPreview.fitLogo(img);assert.equal(replacement.attrs['aria-label'],'Kotex');assert.equal(replacement.attrs.preserveAspectRatio,'xMidYMid meet');assert.equal(replacement.children[0].attrs.href,src);assert.equal(replacement.attrs.viewBox,'96 542 1249 358');
 replacement=null;c.window.CRMOBrandPreview.fitLogo({...img,getAttribute:()=>'/unknown.png'});assert.equal(replacement,null);
});
test('only visible exact-brand works; deduplicates and caps four',()=>{
 const gallery={meta:{},tiles:[tile('Colgate','other'),tile('Kotex','hidden',{isVisible:false}),tile('kotex','a'),tile('Kotex','a'),...['b','c','d','e'].map(x=>tile('Kotex',x))]};
 assert.deepEqual(Array.from(collect([gallery],brand),x=>x.src),['a','b','c','d']);
});
test('private, hidden, unpublished galleries and disabled media excluded',()=>{
 const gs=[{meta:{visible:false},tiles:[tile('Kotex','private')]},{meta:{published:false},tiles:[tile('Kotex','draft')]},{meta:{unpublished:true},tiles:[tile('Kotex','draft2')]},{galleryId:'our-brands',tiles:[tile('Kotex','logo')]},{meta:{},tiles:[tile('Kotex','a',{media:[{src:'disabled',isEnabled:false},{src:'ok'}]})]}];
 assert.deepEqual(Array.from(collect(gs,brand),x=>x.src),['ok']);assert.equal(collect(gs,{...brand,brandConfig:{enableLightbox:false}}).length,0);
});
test('Kotex campaign replacement never replaces brand logos',()=>{
 const s=fs.readFileSync('public/viewer.js','utf8');const f=s.slice(s.indexOf('function hebrewCampaignMedia('),s.indexOf('\nconst normalizeTile'));
 const c={};vm.createContext(c);vm.runInContext(f,c);const logo={overlay:{link:'/projects/kotex/#digital'},media:[{src:'logo'}]};
 assert.equal(c.hebrewCampaignMedia(logo,true)[0].src,'logo');assert.match(c.hebrewCampaignMedia(logo,false)[0].src,/00-opener/);
 assert.match(s,/normalizeTile\(rawTiles\[tileIndex\], galleryIndex, tileIndex, isBrandGalleryObject\(gallery\)\)/);
});
