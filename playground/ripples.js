// Slow ripples of ASCII characters behind the Playground page
(()=>{
const c=document.getElementById('ripples'),g=c.getContext('2d');
const RAMP=" .':;!>+?[{1tfjxnuXUJLQ0Zmqbkho*#";
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let w=0,h=0,last=0;
// every character is drawn once into a strip, then stamped: far cheaper than thousands of fillText calls
const atlas=document.createElement('canvas'),ag=atlas.getContext('2d');
let D=1,tw=0,th=0;
const bake=()=>{tw=Math.round(10*D);th=Math.round(16*D);atlas.width=tw*RAMP.length;atlas.height=th;
  ag.font=`500 ${13*D}px "JetBrains Mono Variable","JetBrains Mono",monospace`;ag.textBaseline='top';ag.fillStyle='#111110';
  for(let i=0;i<RAMP.length;i++){ag.globalAlpha=Math.min(.38,.08+(i+.5)/(RAMP.length*1.1)*.4);ag.fillText(RAMP[i],i*tw,0);}};
const paint=t=>{g.clearRect(0,0,w,h);
  for(let y=0;y<h;y+=15)for(let x=0;x<w;x+=9){
    const v=Math.sin(x*.011+t*.35)+Math.sin(y*.017-t*.27)+Math.sin((x+y)*.008+t*.19)+Math.sin(Math.hypot(x-w*.5,y-h*.5)*.014-t*.4);
    const k=Math.max(0,(v+1)/5);if(k<.04)continue;
    g.drawImage(atlas,Math.min(RAMP.length-1,Math.floor(k*RAMP.length*1.1))*tw,0,tw,th,x,y,10,16);}
  c.frame=(c.frame|0)+1;};   // tells the glass there is something new to frost
const size=()=>{D=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;c.width=w*D;c.height=h*D;g.setTransform(D,0,0,D,0,0);bake();paint(still?3:last/1000);};
const tick=ms=>{if(ms-last>66){last=ms;paint(ms/1000);}requestAnimationFrame(tick);};
addEventListener('resize',size);size();document.fonts&&document.fonts.ready.then(size);
if(!still)requestAnimationFrame(tick);
})();
