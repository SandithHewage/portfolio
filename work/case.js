// case study pages: section tabs
// mark the tab for the section being read; a clicked tab stays marked until you scroll yourself
const bar=document.querySelector('.tabs'),tabs=[...bar.children],secs=tabs.map(a=>document.querySelector(a.hash));
let cur,held=null;
const show=i=>{if(i===cur)return;cur=i;tabs.forEach((a,j)=>a.setAttribute('aria-current',String(j===i)));};
const mark=()=>{if(held!==null)return show(held);
  const line=bar.offsetHeight+40;let i=0;secs.forEach((s,j)=>{if(s.getBoundingClientRect().top<line)i=j;});
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)i=secs.length-1;show(i);};
const fit=()=>{secs.forEach(s=>s.style.scrollMarginTop=bar.offsetHeight+20+'px');mark();};   // the bar is taller when it wraps
// section links scroll without adding #… to the address. The href stays, so a link can still be copied or opened in a new tab
const go=(a,to)=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();
  to.tabIndex=-1;to.focus({preventScroll:true});to.scrollIntoView();});   // keyboard and screen readers move there too
tabs.forEach((a,i)=>{go(a,secs[i]);a.addEventListener('click',()=>{held=i;show(i);});});
go(document.querySelector('.skip'),document.querySelector('main'));
// someone arriving on a section link still lands there, then the address is tidied
addEventListener('load',()=>{if(location.hash)setTimeout(()=>history.replaceState(null,'',location.pathname+location.search),300);});
['wheel','touchstart','pointerdown','keydown'].forEach(t=>addEventListener(t,e=>{if(held!==null&&!bar.contains(e.target)){held=null;}},{passive:true}));
addEventListener('scroll',mark,{passive:true});addEventListener('resize',fit);document.fonts&&document.fonts.ready.then(fit);fit();
