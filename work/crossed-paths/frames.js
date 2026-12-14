// Squircle glass around each screen, matching the Work cards (superellipse corners, n=4, bright rim)
(()=>{
const squircle=(x,y,w,h,r,k=.5)=>{   // k = 2/n: .5 is the Work cards' corner; higher is rounder
  r=Math.min(r,w/2,h/2);const P=[];
  // the four corners, clockwise from top right: centre and direction
  [[x+w-r,y+r,-90],[x+w-r,y+h-r,0],[x+r,y+h-r,90],[x+r,y+r,180]].forEach(([cx,cy,from])=>{
    for(let i=0;i<=16;i++){const a=(from+i*90/16)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      P.push((cx+Math.sign(c)*Math.abs(c)**k*r).toFixed(2)+' '+(cy+Math.sign(s)*Math.abs(s)**k*r).toFixed(2));}});
  return 'M'+P.join('L')+'Z';};
const NS='http://www.w3.org/2000/svg';
const el=(name,attrs,parent)=>{const n=document.createElementNS(NS,name);for(const k in attrs)n.setAttribute(k,attrs[k]);parent.appendChild(n);return n;};
// the masthead chip and the pause button: the same glass, pill-shaped, with squircle ends
document.querySelectorAll('.chip,.hold').forEach(chip=>{
  if(chip.classList.contains('chip')){const label=document.createElement('span');label.textContent=chip.textContent;chip.textContent='';chip.append(label);}
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','pane');
  const body=el('path',{fill:'#fff','fill-opacity':.28},svg),edge=el('path',{fill:'none',stroke:'#111110','stroke-opacity':.05,'stroke-width':1},svg),
    rim=el('path',{fill:'none',stroke:'#fff','stroke-opacity':.8,'stroke-width':1},svg);   // quieter than a button: it's a label
  chip.prepend(svg);chip.classList.add('drawn');
  const fit=()=>{const w=chip.offsetWidth,h=chip.offsetHeight;if(!w)return;
    body.setAttribute('d',squircle(0,0,w,h,h/2,.8));edge.setAttribute('d',squircle(0,0,w,h,h/2,.8));rim.setAttribute('d',squircle(1,1,w-2,h-2,h/2-1,.8));};
  new ResizeObserver(fit).observe(chip);
});
// a two-way switch in the chip's glass: the chosen side sits on a brighter pane that slides across
document.querySelectorAll('.pill').forEach(pill=>{
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');
  const body=el('path',{fill:'#fff','fill-opacity':.28},svg),edge=el('path',{fill:'none',stroke:'#111110','stroke-opacity':.05,'stroke-width':1},svg),
    rim=el('path',{fill:'none',stroke:'#fff','stroke-opacity':.8,'stroke-width':1},svg),thumb=el('g',{},svg),
    pane=el('path',{fill:'#fff','fill-opacity':.8},thumb),line=el('path',{fill:'none',stroke:'#111110','stroke-opacity':.08,'stroke-width':1},thumb);
  pill.prepend(svg);pill.classList.add('drawn');
  const move=()=>{const on=pill.querySelector('[aria-pressed=true]');thumb.style.transform=`translateX(${on.offsetLeft}px)`;};
  const fit=()=>{const w=pill.offsetWidth,h=pill.offsetHeight,on=pill.querySelector('[aria-pressed=true]');if(!w)return;
    body.setAttribute('d',squircle(0,0,w,h,h/2,.8));edge.setAttribute('d',squircle(0,0,w,h,h/2,.8));rim.setAttribute('d',squircle(1,1,w-2,h-2,h/2-1,.8));
    const t=squircle(0,on.offsetTop,on.offsetWidth,on.offsetHeight,on.offsetHeight/2,.8);pane.setAttribute('d',t);line.setAttribute('d',t);move();};
  new ResizeObserver(fit).observe(pill);
  pill.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    pill.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));move();
    pill.dispatchEvent(new CustomEvent('pick',{detail:b.dataset.mode}));});
});
// pictures: a thinner, quieter pane than the screens' frames
document.querySelectorAll('.glaze').forEach(pane=>{
  const img=pane.querySelector('img,[data-screen]'),svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');
  const body=el('path',{fill:'#fff','fill-opacity':.3},svg),edge=el('path',{fill:'none',stroke:'#111110','stroke-opacity':.06,'stroke-width':1},svg),
    rim=el('path',{fill:'none',stroke:'#fff','stroke-opacity':.9,'stroke-width':1.25},svg);
  pane.prepend(svg);pane.classList.add('drawn');
  const fit=()=>{const w=pane.offsetWidth,h=pane.offsetHeight;if(!w||!img.offsetWidth)return;
    const sq=img.hasAttribute('data-square'),r=sq?16:28;   // a chessboard keeps its corners
    body.setAttribute('d',squircle(0,0,w,h,r));edge.setAttribute('d',squircle(0,0,w,h,r));rim.setAttribute('d',squircle(.75,.75,w-1.5,h-1.5,r-1));
    if(!sq) img.style.clipPath=`path('${squircle(0,0,img.offsetWidth,img.offsetHeight,22)}')`;};
  const watch=new ResizeObserver(fit);watch.observe(pane);watch.observe(img);
});
document.querySelectorAll('.frame').forEach((frame,i)=>{
  const img=frame.querySelector('img,[data-screen]'),svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');
  const g=el('linearGradient',{id:'rim'+i,x1:0,y1:0,x2:1,y2:1},el('defs',{},svg));
  [[0,1],[.3,.5],[.5,.35],[.7,.55],[1,1]].forEach(([o,a])=>el('stop',{offset:o,'stop-color':'#fff','stop-opacity':a},g));
  const body=el('path',{fill:'#EBEAE8'},svg);
  const glow=el('path',{fill:'none',stroke:'#fff','stroke-opacity':.45,'stroke-width':4},svg);
  const rim=el('path',{fill:'none',stroke:`url(#rim${i})`,'stroke-width':1.5},svg);
  const edge=el('path',{fill:'none',stroke:'#111110','stroke-opacity':.09,'stroke-width':1},svg);     // defines the sides, where the white rim is faint
  const screen=el('path',{fill:'none',stroke:'#111110','stroke-opacity':.1,'stroke-width':1},svg);     // and where the screen meets the glass
  frame.prepend(svg);frame.classList.add('drawn');
  const fit=()=>{const w=frame.offsetWidth,h=frame.offsetHeight;if(!w||!img.offsetWidth)return;
    body.setAttribute('d',squircle(0,0,w,h,52));glow.setAttribute('d',squircle(2,2,w-4,h-4,50));rim.setAttribute('d',squircle(.75,.75,w-1.5,h-1.5,51));
    edge.setAttribute('d',squircle(0,0,w,h,52));
    screen.setAttribute('d',squircle(img.offsetLeft-.5,img.offsetTop-.5,img.offsetWidth+1,img.offsetHeight+1,42.5));
    img.style.clipPath=`path('${squircle(0,0,img.offsetWidth,img.offsetHeight,42)}')`;};
  const watch=new ResizeObserver(fit);watch.observe(frame);watch.observe(img);
});
})();
