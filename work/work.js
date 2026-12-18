// Frosted glass cards. One canvas: a shader
// frosts and softly lights it inside each card's squircle. DOM cards only supply position and hover.
// A canvas marked data-local covers just the area CSS gives it (the case study's walkthrough), not the page.
(()=>{
const canvas=document.getElementById('glass'),cards=[...document.querySelectorAll('.card')];
const gl=canvas.getContext('webgl',{antialias:false,alpha:false});
if(!gl){document.body.classList.add('no-gl');return;}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,local=canvas.hasAttribute('data-local');
const N=cards.length;
const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const fs=`precision highp float;
uniform sampler2D T;uniform vec2 R,M;uniform float D;uniform vec4 C[${N}];uniform float H[${N}];
vec3 bg(vec2 p){return texture2D(T,p/R).rgb;}
// squircle-cornered box: superellipse (n=4) corners
float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;vec2 m=max(q,0.);return sqrt(sqrt(m.x*m.x*m.x*m.x+m.y*m.y*m.y*m.y))+min(max(q.x,q.y),0.)-r;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  vec3 col=bg(p);
  for(int i=0;i<${N};i++){
    vec2 b=C[i].zw*.5,c=C[i].xy+b,q=p-c;float r=min(52.*D,min(b.x,b.y)),h=H[i];
    float d=sd(q,b,r);
${local?'':'    col*=1.-(.045+.008*h)*exp(-max(sd(q-vec2(0.,12.*D),b,r),0.)/(20.*D))*step(0.,d);'}   // soft shadow (the cards only: the walkthrough's pane sits flat)
    if(d<1.){
      vec2 e=vec2(1.,0.);
      vec2 g=vec2(sd(q+e.xy,b,r)-sd(q-e.xy,b,r),sd(q+e.yx,b,r)-sd(q-e.yx,b,r)),n=g/max(length(g),1e-3);   // no direction along the middle: a zero there, not a NaN (black pixels)
      float bev=34.*D,t=clamp(1.+d/bev,0.,1.);                 // 0 in the flat middle, 1 at the rim
      vec2 s=p-n*t*t*t*20.*D-q*(.015+.002*h);                    // lens: the rim pulls in what's beside it, the body magnifies
      vec3 a=vec3(0.);float bl=mix(6.,3.,t)*D,hs=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
      for(int k=0;k<24;k++){float f=float(k),an=f*2.39996+hs*6.2832;a+=bg(s+vec2(cos(an),sin(an))*sqrt((f+.5)/24.)*bl*2.);}
      a/=24.;
      a+=(hs-.5)*.022;                                          // matte grain
      a=mix(a,vec3(1.),.2+.012*h);                              // milky body
      vec2 L=normalize(M-c+vec2(1e-3));                          // light follows the pointer
      float rim=exp(d/(1.4*D)),facing=abs(dot(n,normalize(mix(vec2(-.6,-.8),L,h*.25))));
      a+=rim*(.08+.4*pow(facing,3.));
      a+=.04*t*t*pow(facing,2.);
      a+=h*.025*exp(-length(p-M)/(160.*D));                      // glow under the pointer
      a-=.025*smoothstep(.55,.95,t)*(1.-rim);                    // thickness
      col=mix(col,a,clamp(.5-d,0.,1.));
    }
  }
  gl_FragColor=vec4(col,1.);
}`;
const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s;};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){document.body.classList.add('no-gl');canvas.remove();return;}
gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
for(const [k,v] of [['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);
const U=n=>gl.getUniformLocation(pr,n),uR=U('R'),uM=U('M'),uD=U('D'),uC=U('C'),uH=U('H');

const field=document.createElement('canvas'),g=field.getContext('2d');
let D=1,w=0,h=0;
const size=()=>{D=Math.min(devicePixelRatio||1,ripples?1.5:2);w=ripples?innerWidth:document.documentElement.clientWidth;h=ripples?innerHeight:Math.max(innerHeight,document.body.offsetHeight);
  if(local){w=canvas.clientWidth;h=canvas.clientHeight;}
  else if(!ripples)Object.assign(canvas.style,{position:'absolute',width:w+'px',height:h+'px'});
  canvas.width=field.width=Math.round(w*D);canvas.height=field.height=Math.round(h*D);gl.viewport(0,0,canvas.width,canvas.height);lastField=-1;};
// backdrop for the glass to frost: plain concrete, plus the page's ASCII ripples where it has them (Playground)
const ripples=document.getElementById('ripples');if(ripples)ripples.style.opacity=0;
const paint=()=>{g.fillStyle='#E4E3E0';g.fillRect(0,0,field.width,field.height);
  if(ripples){g.drawImage(ripples,0,0,field.width,field.height);
    // keep the header and bottom text clear
    const H=field.height,f=g.createLinearGradient(0,0,0,H),at=v=>Math.max(0,Math.min(1,v*16*D/H));
    f.addColorStop(at(4),'#E4E3E0');f.addColorStop(at(13),'rgba(228,227,224,0)');f.addColorStop(1-at(13),'rgba(228,227,224,0)');f.addColorStop(1-at(4),'#E4E3E0');
    g.fillStyle=f;g.fillRect(0,0,field.width,H);}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,field);};

let moved=false;
const mouse=[-1e4,-1e4],hov=new Float32Array(N),box=new Float32Array(N*4);let lastField=-1,seen=-1;
const canHover=matchMedia('(hover: hover)').matches;   // a tap must not leave a card stuck in its hover state
addEventListener('pointermove',e=>{mouse[0]=ripples||local?e.clientX:e.pageX;mouse[1]=ripples||local?e.clientY:e.pageY;if(hov.some(v=>v>0))moved=true;if(still)draw(0);},{passive:true});
// phones have no cursor: the light travels as you scroll, tilt or drag a finger, and every card catches it
let aim=null,at=null,tick=0;   // phones: where the light is heading, and where it is now (screen coordinates)
if(!canHover&&!still){
  let tilt=[0,0],base;   // the light follows scrolling and, where the phone shares it, tilt. Touching does nothing
  const light=()=>{const p=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
    aim=[innerWidth*(.1+.8*p+tilt[0]*.6),innerHeight*(.2+.55*p+tilt[1]*.35)];at??=aim.slice();};
  addEventListener('scroll',light,{passive:true});addEventListener('resize',light);
  addEventListener('deviceorientation',e=>{if(e.gamma===null)return;base??={g:e.gamma,b:e.beta};
    base.g+=(e.gamma-base.g)*.01;base.b+=(e.beta-base.b)*.01;
    tilt=[Math.max(-1,Math.min(1,(e.gamma-base.g)/20)),Math.max(-1,Math.min(1,(e.beta-base.b)/20))];light();},{passive:true});
  light();
}
const glide=ms=>{   // closes part of the gap every frame: scroll steps and sensor noise become one steady drift
  if(!aim)return;const k=1-Math.exp(-Math.min(64,ms-(tick||ms))/140);tick=ms;
  const page=!(ripples||local);at[0]+=(aim[0]-at[0])*k;at[1]+=(aim[1]-at[1])*k;
  mouse[0]=at[0]+(page?scrollX:0);mouse[1]=at[1]+(page?scrollY:0);
  if(Math.abs(aim[0]-at[0])+Math.abs(aim[1]-at[1])>.05)moved=true;};   // idle when it has arrived, so the page isn't redrawn for nothing
const draw=ms=>{
  glide(ms);
  // only redraw when something changed: new ripples, a hover easing, or the cards moving
  let dirty=lastField<0||moved;moved=false;
  if(lastField<0||(ripples&&ripples.frame!==seen)){paint();lastField=ms;seen=ripples&&ripples.frame;dirty=true;}
  const o=local&&canvas.getBoundingClientRect();
  cards.forEach((c,i)=>{const b=c.getBoundingClientRect(),sx=o?-o.left:ripples?0:scrollX,sy=o?-o.top:ripples?0:scrollY;[(b.left+sx)*D,(b.top+sy)*D,b.width*D,b.height*D].forEach((v,j)=>{if(box[i*4+j]!==Math.fround(v)){box[i*4+j]=v;dirty=true;}});
    const to=canHover?(c.matches(':hover')?1:0):(still?0:2.2);if(Math.abs(to-hov[i])>.002){hov[i]=still?to:hov[i]+(to-hov[i])*.35;dirty=true;}});
  if(dirty){
  gl.uniform2f(uR,canvas.width,canvas.height);gl.uniform2f(uM,(mouse[0]-(o?o.left:0))*D,(mouse[1]-(o?o.top:0))*D);gl.uniform1f(uD,D);gl.uniform4fv(uC,box);gl.uniform1fv(uH,hov);
  gl.drawArrays(gl.TRIANGLES,0,3);}
  if(!still)requestAnimationFrame(draw);};
const redraw=()=>{lastField=-1;if(still)draw(0);};
addEventListener('resize',()=>{size();redraw();});addEventListener('scroll',()=>{if(still)redraw();},{passive:true});   // otherwise the frame loop already follows the page
if(local)new ResizeObserver(()=>{size();redraw();}).observe(canvas);
size();draw(0);document.fonts&&document.fonts.ready.then(redraw);
})();
