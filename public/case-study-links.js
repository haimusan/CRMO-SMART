/* Approved case-study links; shared by public viewer and private editor. */
(() => {
 const entries=[{"slug": "vodka-berlin", "title": "Vodka Berlin — אשליה של תנועה", "category": "pos-mix"}, {"slug": "joystick-plus", "title": "Joystick+ — להתנסות לפני שבוחרים", "category": "stores"}, {"slug": "lindor", "title": "LINDOR — מאריזה לתצוגה", "category": "packaging"}, {"slug":"babyland_2023","href":"/babyland_2023","title":"Huggies · Babyland 2023","category":"exhibitions"}];
 function mount(){
  for(const entry of entries){
   const ids=entry.category==='pos-mix'?['pos-mix','retail-pos']: [entry.category];
   for(const id of ids){
    const section=document.getElementById(id);
    if(!section||section.querySelector('[data-case-study="'+entry.slug+'"]'))continue;
    const p=document.createElement('p');p.dataset.caseStudy=entry.slug;p.style.cssText='margin:20px 0 0;font:inherit';
    const a=document.createElement('a');a.href=entry.href||('/projects/'+entry.slug+'/');a.textContent='לסיפור הפרויקט: '+entry.title;
    a.style.cssText='color:inherit;text-underline-offset:4px;display:inline-block;padding:10px 0';p.append(a);section.append(p);
   }
  }
 }
 mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
})();
