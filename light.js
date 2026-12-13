/* light.js: season and time-of-day grading of a real photograph (WebGL, CSS fallback).
   The photo is real. Sky colour, sun, interior lights, snow and foliage colour are simulated. */
(function(){
const VS="attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
const FS=`precision highp float;
varying vec2 v;
uniform sampler2D uT,uM;
uniform vec4 uSe;
uniform vec3 uZen,uHor,uTint,uGlow,uFogC;
uniform float uMix,uExp,uSat,uGam,uStars,uLights,uOrig,uSunX,uFog,uSkyRef,uHasM;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}
vec3 hsv2rgb(vec3 c){vec4 K=vec4(1.,2./3.,1./3.,3.);vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
 vec3 o=texture2D(uT,v).rgb;vec3 c=o;
 vec3 m=uHasM>.5?texture2D(uM,v).rgb:vec3(0.);
 float sky=m.r,win=m.g,gnd=m.b;
 float L=lum(o);
 vec3 h=rgb2hsv(c);
 float veg=smoothstep(.12,.18,h.x)*(1.-smoothstep(.43,.5,h.x))*smoothstep(.18,.34,h.y)*smoothstep(.06,.16,h.z)*(1.-sky)*(1.-win);
 float n=vn(v*vec2(140.,95.)),n2=vn(v*vec2(11.,8.));
 vec3 cA=hsv2rgb(vec3(mix(h.x,mix(.04,.13,n2),.55+.4*n),min(1.,h.y*1.2+.1),min(1.,h.z*1.08)));
 vec3 cS=hsv2rgb(vec3(mix(h.x,.27,.4),min(1.,h.y*1.1),min(1.,h.z*1.1+.02)));
 vec3 cW=hsv2rgb(vec3(h.x,h.y*.3,mix(h.z,.78,.4)));
 c=mix(c,cS*uSe.x+c*uSe.y+cA*uSe.z+cW*uSe.w,veg);
 float snow=uSe.w*clamp(gnd*(.8+.2*n2)+veg*.5*smoothstep(.35,.75,n2*.6+L*.7),0.,1.);
 c=mix(c,vec3(.90,.93,.97)*(.66+.42*L),snow*.92);
 c=mix(c,vec3(lum(c))*vec3(.97,1.,1.04),uSe.w*.25);
 vec3 sc=pow(c,vec3(uGam))*uExp*uTint;
 sc=mix(vec3(lum(sc)),sc,uSat);
 float y=clamp(v.y/.62,0.,1.);
 float gx=exp(-pow((v.x-uSunX)*1.7,2.));
 sc+=uGlow*gx*.10*L;
 vec3 sk=mix(uZen,uHor,pow(y,1.5))+uGlow*gx*pow(y,2.2);
 sk*=mix(1.,clamp(L/max(uSkyRef,.2),.55,1.35),.65);
 float st=step(.9988,h1(floor(v*vec2(560.,373.))))*uStars*(1.-y*.8);
 sk+=vec3(st)*.9;
 vec3 outc=mix(sc,mix(sc,sk,uMix),sky);
 vec3 warm=vec3(1.,.80,.54);
 vec3 lit=(o*.95+.16)*warm*1.12;
 outc=mix(outc,max(outc,lit),win*uLights);
 float halo=0.;
 for(int i=0;i<8;i++){float a=float(i)*.7854;halo+=texture2D(uM,v+vec2(cos(a),sin(a)*1.5)*.028).g;}
 halo=uHasM>.5?halo/8.:0.;
 outc+=warm*halo*uLights*.16*(1.-win)*(1.-sky*.6);
 outc=mix(outc,uFogC,uFog*(1.-win*uLights));
 gl_FragColor=vec4(mix(clamp(outc,0.,1.),o,uOrig),1.);
}`;
const KEYS=[
 {s:-1,  zen:[.012,.02,.06], hor:[.05,.07,.15], mix:1,  exp:.24, tint:[.60,.74,1.15], sat:.55, gam:1.12, stars:1,  glow:[0,0,0]},
 {s:-.35,zen:[.06,.10,.28],  hor:[.36,.33,.50], mix:1,  exp:.42, tint:[.72,.82,1.15], sat:.72, gam:1.08, stars:.2, glow:[.35,.18,.12]},
 {s:0,   zen:[.20,.29,.55],  hor:[1,.60,.34],   mix:.95,exp:.70, tint:[1.1,.9,.76],   sat:.95, gam:1.03, stars:0,  glow:[.8,.42,.15]},
 {s:.25, zen:[.30,.48,.78],  hor:[.98,.84,.66], mix:.7, exp:.92, tint:[1.09,.98,.86], sat:1.04,gam:1,    stars:0,  glow:[.35,.24,.1]},
 {s:.6,  zen:[.27,.50,.86],  hor:[.72,.84,.96], mix:.3, exp:1,   tint:[1.02,1,.97],   sat:1,   gam:1,    stars:0,  glow:[0,0,0]},
 {s:1,   zen:[.25,.49,.88],  hor:[.70,.83,.97], mix:.18,exp:1.03,tint:[1,1,1],        sat:1,   gam:1,    stars:0,  glow:[0,0,0]}];
/* Sunrise and sunset in Tbilisi (UTC+4, no daylight saving) near the middle of each season,
   rounded: mid April, mid July, mid October, mid January. Peak is relative noon sun height. */
const SUN={spring:{sr:6.4,ss:19.75,peak:.88},summer:{sr:5.6,ss:20.6,peak:1},autumn:{sr:7.2,ss:18.35,peak:.8},winter:{sr:8.4,ss:17.9,peak:.62}};
const ORDER=["spring","summer","autumn","winter"];
const lerp=(a,b,t)=>a+(b-a)*t, l3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const sst=(a,b,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
function sunOf(w){let sr=0,ss=0,pk=0;ORDER.forEach((k,i)=>{sr+=SUN[k].sr*w[i];ss+=SUN[k].ss*w[i];pk+=SUN[k].peak*w[i];});return{sr,ss,pk};}
function grade(w,t){
 const {sr,ss,pk}=sunOf(w);let s;
 if(t>=sr&&t<=ss)s=pk*Math.sin(Math.PI*(t-sr)/(ss-sr));else{const d=Math.min(Math.abs(t-sr),Math.abs(t-ss));s=-Math.min(1,d/1.7);}
 let i=0;while(i<KEYS.length-2&&s>KEYS[i+1].s)i++;
 const a=KEYS[i],b=KEYS[i+1],f=Math.min(1,Math.max(0,(s-a.s)/(b.s-a.s)));
 const g={s,zen:l3(a.zen,b.zen,f),hor:l3(a.hor,b.hor,f),mix:lerp(a.mix,b.mix,f),exp:lerp(a.exp,b.exp,f),tint:l3(a.tint,b.tint,f),sat:lerp(a.sat,b.sat,f),gam:lerp(a.gam,b.gam,f),stars:lerp(a.stars,b.stars,f),glow:l3(a.glow,b.glow,f)};
 const morning=t<13;
 if(morning){const k=sst(.45,-.1,s)*sst(-.6,-.1,s);g.hor=l3(g.hor,[.98,.68,.62],k*.6);g.tint=l3(g.tint,[1.03,.95,.96],k*.5);}
 g.sunX=morning?.14:.86;
 const sp=w[0],au=w[2],wi=w[3],day=sst(-.2,.3,s);
 const grey=x=>{const L=(.299*x[0]+.587*x[1]+.114*x[2])*1.08;return[L*.95,L*.97,L];};
 g.zen=l3(g.zen,grey(g.zen),.62*wi);g.hor=l3(g.hor,grey(g.hor),.5*wi);
 g.mix=lerp(g.mix,Math.max(g.mix,.85),wi);g.exp*=1-.06*wi;g.sat*=1-.2*wi;
 g.tint=[g.tint[0]*(1+.03*au),g.tint[1],g.tint[2]*(1-.06*au+.03*wi)];
 g.glow=g.glow.map(x=>x*(1-.55*wi));
 g.fog=.1*wi*day+(morning?.07*sp*sst(.5,.05,s)*sst(-.4,0,s):0);
 g.fogC=l3(g.hor,[.86,.88,.91],.55).map(x=>x*Math.max(.3,g.exp));
 let li=sst(.14,-.12,s);if(t<sr)li*=Math.min(1,Math.max(.35,(t-5.2)/.8));
 g.lights=li;g.sr=sr;g.ss=ss;
 return g;
}
function phase(g,t){const s=g.s;if(s<=-.75)return"night";if(s<0)return t<13?"dawn":"dusk";if(s<.3)return t<13?"sunrise":"sunset";if(t<11)return"morning";if(t<15)return"noon";return"afternoon";}
function create(canvas){
 let gl=null;try{gl=canvas.getContext("webgl",{preserveDrawingBuffer:true,antialias:false})||canvas.getContext("experimental-webgl");}catch(e){}
 const st={w:[0,1,0,0],target:[0,1,0,0],t:13,orig:0,skyRef:.7,hasM:0,img:null,ready:false,raf:0};
 let U={},texT=null,texM=null;
 if(gl){
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null;}return s;};
  const pr=gl.createProgram(),a=sh(gl.VERTEX_SHADER,VS),b=sh(gl.FRAGMENT_SHADER,FS);
  if(a&&b){gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);}
  if(!a||!b||!gl.getProgramParameter(pr,gl.LINK_STATUS))gl=null;
  else{
   gl.useProgram(pr);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   const loc=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
   ["uT","uM","uSe","uZen","uHor","uTint","uGlow","uFogC","uMix","uExp","uSat","uGam","uStars","uLights","uOrig","uSunX","uFog","uSkyRef","uHasM"].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
   gl.uniform1i(U.uT,0);gl.uniform1i(U.uM,1);
  }
 }
 const mkTex=(unit,img)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);return t;};
 const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});
 function draw(){
  const g=grade(st.w,st.t);st.last=g;
  if(!st.ready)return g;
  if(gl){
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.uniform4fv(U.uSe,st.w);gl.uniform3fv(U.uZen,g.zen);gl.uniform3fv(U.uHor,g.hor);gl.uniform3fv(U.uTint,g.tint);gl.uniform3fv(U.uGlow,g.glow);gl.uniform3fv(U.uFogC,g.fogC);
   gl.uniform1f(U.uMix,g.mix);gl.uniform1f(U.uExp,g.exp);gl.uniform1f(U.uSat,g.sat);gl.uniform1f(U.uGam,g.gam);gl.uniform1f(U.uStars,g.stars);gl.uniform1f(U.uLights,g.lights);
   gl.uniform1f(U.uOrig,st.orig);gl.uniform1f(U.uSunX,g.sunX);gl.uniform1f(U.uFog,g.fog);gl.uniform1f(U.uSkyRef,st.skyRef);gl.uniform1f(U.uHasM,st.hasM);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }else{
   const c=canvas.getContext("2d");if(!c)return g;
   c.filter=st.orig?"none":`brightness(${(g.exp*1.05).toFixed(2)}) saturate(${(g.sat*(1-.4*st.w[3])).toFixed(2)}) sepia(${(st.w[2]*.25+(g.tint[0]>1.05?.25:0)).toFixed(2)}) hue-rotate(${g.tint[2]>1.05?-18:0}deg)`;
   c.drawImage(st.img,0,0,canvas.width,canvas.height);
  }
  return g;
 }
 function tick(){
  let moving=false;
  for(let i=0;i<4;i++){const d=st.target[i]-st.w[i];if(Math.abs(d)>.004){st.w[i]+=d*.14;moving=true;}else st.w[i]=st.target[i];}
  draw();st.raf=moving?requestAnimationFrame(tick):0;
 }
 return{
  webgl:!!gl,
  async load(photo,mask,skyRef){
   st.ready=false;const img=await loadImg(photo);let mk=null;if(mask){try{mk=await loadImg(mask);}catch(e){}}
   st.img=img;canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;st.skyRef=skyRef||.7;st.hasM=mk?1:0;
   if(gl){if(texT)gl.deleteTexture(texT);if(texM)gl.deleteTexture(texM);texT=mkTex(0,img);texM=mk?mkTex(1,mk):null;}
   st.ready=true;draw();
  },
  set(o){
   if(o.time!=null)st.t=o.time;
   if(o.orig!=null)st.orig=o.orig?1:0;
   if(o.season){st.target=ORDER.map(k=>k===o.season?1:0);if(o.instant)st.w=st.target.slice();}
   if(!st.raf)st.raf=requestAnimationFrame(tick);
   return grade(st.target,st.t);
  },
  snap(season,t){st.w=ORDER.map(k=>k===season?1:0);st.target=st.w.slice();st.t=t;st.orig=0;draw();try{return canvas.toDataURL('image/jpeg',.82);}catch(e){return null;}},
  peek(season,t){return grade(ORDER.map(k=>k===season?1:0),t);},
  phase,SUN
 };
}
window.MHDLight={create,SUN,grade,phase};
})();
