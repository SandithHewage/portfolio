// Contact buttons, shared by every page. The home page listens for the events so Mazzy can react.
const look=el=>document.dispatchEvent(new CustomEvent('contact:look',{detail:el}));
{ // Contact: open/close the two buttons; she glances at whichever you point at
  const link=document.querySelector('[aria-controls="reach"]'),nav=link.closest('nav'),reach=document.getElementById('reach');
  reach.inert=true;
  // squircle outline: Figma-style smoothed corners (radius 10, smoothing .6), fitted to each button's size
  const squircle=(w,h,r,sm)=>{r=Math.min(r,w/2,h/2);sm=Math.max(0,Math.min(sm,Math.min(w,h)/2/r-1));
    const p=(1+sm)*r,am=90*(1-sm),L=Math.sin(am/2*Math.PI/180)*r*Math.SQRT2,al=(90-am)/2,p34=r*Math.tan(al/2*Math.PI/180),
      be=45*sm*Math.PI/180,c=p34*Math.cos(be),d=c*Math.tan(be),b=(p-L-c-d)/3,a=2*b,f=v=>+v.toFixed(3);
    return `M${f(w-p)} 0c${f(a)} 0 ${f(a+b)} 0 ${f(a+b+c)} ${f(d)}a${r} ${r} 0 0 1 ${f(L)} ${f(L)}c${f(d)} ${f(c)} ${f(d)} ${f(b+c)} ${f(d)} ${f(a+b+c)}`+
      `L${w} ${f(h-p)}c0 ${f(a)} 0 ${f(a+b)} ${f(-d)} ${f(a+b+c)}a${r} ${r} 0 0 1 ${f(-L)} ${f(L)}c${f(-c)} ${f(d)} ${f(-(b+c))} ${f(d)} ${f(-(a+b+c))} ${f(d)}`+
      `L${f(p)} ${h}c${f(-a)} 0 ${f(-(a+b))} 0 ${f(-(a+b+c))} ${f(-d)}a${r} ${r} 0 0 1 ${f(-L)} ${f(-L)}c${f(-d)} ${f(-c)} ${f(-d)} ${f(-(b+c))} ${f(-d)} ${f(-(a+b+c))}`+
      `L0 ${f(p)}c0 ${f(-a)} 0 ${f(-(a+b))} ${f(d)} ${f(-(a+b+c))}a${r} ${r} 0 0 1 ${f(L)} ${f(-L)}c${f(c)} ${f(-d)} ${f(b+c)} ${f(-d)} ${f(a+b+c)} ${f(-d)}Z`;};
  reach.querySelectorAll('a').forEach(btn=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','sq');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');svg.appendChild(path);btn.prepend(svg);
    const fit=()=>{const w=btn.offsetWidth,h=btn.offsetHeight;if(!w)return;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
      path.setAttribute('d',squircle(w-1,h-1,Math.round(h*.33),.6));path.setAttribute('transform','translate(.5 .5)');};
    fit();new ResizeObserver(fit).observe(btn);document.fonts&&document.fonts.ready.then(fit);});
  const setOpen=o=>{nav.classList.toggle('contact-open',o);link.setAttribute('aria-expanded',String(o));reach.inert=!o;if(!o)reach.querySelector('.hint').classList.remove('show');};
  // mouse: resting on CONTACT for a moment opens the buttons; they stay while the pointer is on that row and for a short
  // grace period after it leaves. Clicking CONTACT pins them open (a second click closes). Touch and keyboard: tap/Enter to open.
  let pinned=false,openT=0,closeT=0;const row=link.closest('.row'),isOpen=()=>nav.classList.contains('contact-open');
  const hoverable=matchMedia('(hover: hover) and (pointer: fine)');
  const close=()=>{pinned=false;setOpen(false);};
  link.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||!hoverable.matches)return;clearTimeout(closeT);
    if(!isOpen())openT=setTimeout(()=>setOpen(true),40);});
  row.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')clearTimeout(closeT);});
  row.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;clearTimeout(openT);if(!pinned&&isOpen())closeT=setTimeout(()=>setOpen(false),300);});
  link.addEventListener('click',e=>{e.preventDefault();clearTimeout(openT);clearTimeout(closeT);   // opens the buttons; no #contact in the address
    if(!isOpen()){pinned=true;setOpen(true);}else if(!pinned)pinned=true;else close();});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()){close();link.focus();}});
  addEventListener('pointerdown',e=>{if(!e.target.closest('nav .row'))close();});
  const hint=reach.querySelector('.hint'),sr=reach.querySelector('.sr');let hintFor=null,copiedT=0;
  const label=b=>b.classList.contains('copied')?'copied to clipboard':b.dataset.hint;
  const ht=hint.querySelector('.ht');let swapT=0;
  const setText=(txt,fade)=>{if(ht.textContent===txt&&!ht.classList.contains('out'))return;clearTimeout(swapT);
    if(!fade){ht.classList.remove('out');ht.textContent=txt;return;}
    ht.classList.add('out');swapT=setTimeout(()=>{ht.textContent=txt;ht.classList.remove('out');},70);};
  const showHint=b=>{setText(label(b),hint.classList.contains('show'));hint.classList.add('show');hintFor=b;};
  const hideHint=b=>{if(hintFor===b){hint.classList.remove('show');hintFor=null;}};
  const copyText=t=>navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t):Promise.reject();
  const copyFallback=t=>{const x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.cssText='position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(x);x.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}x.remove();return ok;};
  reach.querySelectorAll('a').forEach(b=>{
    b.addEventListener('pointerenter',()=>{look(b);showHint(b);});b.addEventListener('pointerleave',()=>{look(null);hideHint(b);});
    b.addEventListener('focus',()=>{look(b);showHint(b);});b.addEventListener('blur',()=>{look(null);hideHint(b);});});
  // Email: with a mouse, a click copies the address (a mail link does nothing for people who use webmail);
  // on phones a tap opens the mail app. If copying isn't possible, it falls back to the mail link.
  const mail=reach.querySelector('[data-copy]');
  mail.addEventListener('click',e=>{if(!hoverable.matches)return;e.preventDefault();const t=mail.dataset.copy;
    const done=()=>{mail.classList.add('copied');if(hintFor===mail||!hintFor)showHint(mail);sr.textContent='Email address copied';
      document.dispatchEvent(new CustomEvent('contact:copied'));
      clearTimeout(copiedT);};
    copyText(t).then(done,()=>{copyFallback(t)?done():location.href=mail.href;});});
  // the copied state holds while you're on the button; once you move away (and the hint has faded) it quietly resets
  const resetCopied=()=>{clearTimeout(copiedT);copiedT=setTimeout(()=>{mail.classList.remove('copied');sr.textContent='';},400);};   // the hint text updates the next time you point at it
  mail.addEventListener('pointerleave',resetCopied);mail.addEventListener('blur',resetCopied);
  mail.addEventListener('pointerenter',()=>clearTimeout(copiedT));
}

