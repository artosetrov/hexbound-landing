/* Hero of the landing page: one camera moves through painted layers, from outside the wall to the arena street. */
(()=>{
const $=s=>document.querySelector(s),run=$('#hero'),stage=$('#stage'),cv=$('#gl'),fx=$('#fx'),x2=fx.getContext('2d'),L=$('#L'),R=$('#R'),Ta=$('#a'),Tb=$('#b');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(x,a,b)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const calm=false,still=$('#still');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
const big=innerWidth>700&&gl&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=8192,dir=big?'/assets/v3/hi/':'/assets/v3/lo/';
const prog=(v,f)=>{const s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+c);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,v));gl.attachShader(p,s(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const NOISE=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
const VQ=`in vec2 a;uniform vec4 B;uniform vec2 R;out vec2 uv;void main(){uv=a;vec2 q=(B.xy+a*B.zw)/R*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
/* quiet night behind everything: gradient, a few slow stars, the moon's warm halo */
const SKY=gl&&prog(VQ,`in vec2 uv;out vec4 o;uniform vec2 S,M;uniform float t,r,br;${NOISE}
void main(){vec2 v=vec2(uv.x,1.-uv.y),p=(v-.5)*S/S.y,m=vec2((M.x-.5)*S.x/S.y,M.y-.5);float d=length(p-m);
vec3 c=mix(vec3(.135,.145,.235),vec3(.032,.038,.085),smoothstep(.15,1.,v.y));
c*=.94+.12*fb(p*1.6+vec2(-t*.006,0.));
vec2 g=floor(v*S/2.);float st=step(.9982,h(g*.7137+17.3))*(.6+.4*sin(t*.5+h(g)*40.));c+=st*vec3(.30,.28,.24)*smoothstep(.4,.8,v.y)*smoothstep(r*1.2,r*2.4,d);
float e=max(d-r*.9,0.)/r;c+=br*(vec3(.62,.42,.17)*exp(-e*2.6)*.30+vec3(.42,.30,.18)*exp(-e*.85)*.20);
c+=(h(gl_FragCoord.xy+fract(t))-.5)/200.;o=vec4(c,1.);}`);
/* moon and clouds are separate pictures, as on the hub screen of the game */
const PIC=gl&&prog(VQ,`in vec2 uv;out vec4 o;uniform sampler2D T;uniform float al,moon,tone;uniform vec4 B;uniform vec3 M;uniform vec2 R;
void main(){vec4 c=texture(T,uv);if(c.a<.004)discard;vec3 k=c.rgb/c.a;
if(moon>.5){k=mix(k,vec3(dot(k,vec3(.4,.5,.1))),.10);k=pow(k,vec3(.86,.80,1.0))*vec3(1.,.86,.56);k=k*.86+vec3(.055,.045,.03);}
else{float g=k.r;float d=length(B.xy+uv*B.zw-M.xy)/M.z;float l=exp(-d*.62);k=mix(vec3(.035,.04,.085),vec3(.35,.37,.48),pow(g,1.25))*tone+vec3(.62,.43,.20)*l*(.10+.62*g*g);}
o=vec4(k*c.a,c.a)*al;}`);
/* the whole street is one sheet bent into depth: houses at the sides stand nearer than the arena, so nothing can come loose */
/* painted layer: distance haze, breathing window light, licking flames */
const IFS=`in vec2 uv;out vec4 o;uniform sampler2D T;uniform float t,al,haze,dark,warm,seed,wl;uniform vec3 H;uniform vec4 F;uniform vec2 Fr;uniform float flip;${NOISE}
void main(){vec2 u=uv;if(Fr.x>0.){for(int i=0;i<2;i++){vec2 f=i==0?F.xy:F.zw;vec2 d=(u-f)/Fr;float m=smoothstep(1.,.2,length(d))*smoothstep(1.,-.6,d.y);u.x+=(n(vec2(u.y*70./Fr.y*.02+t*5.,t*1.5+float(i)*7.))-.5)*Fr.x*.55*m*smoothstep(.5,-1.,d.y);u.y+=(n(vec2(t*4.+float(i)*3.,u.x*40.))-.5)*Fr.y*.14*m;}}
vec4 c=texture(T,u);if(c.a<.004)discard;vec3 k=c.rgb/c.a;
float w=smoothstep(.22,.55,k.r-k.b)*smoothstep(.4,.8,k.r);float fl=.90+.20*n(vec2(t*.55+seed,0.)+floor(u*vec2(26.,16.))*3.1);
k=mix(k*dark*vec3(.90,.95,1.10),k*mix(1.,fl*1.28,warm),w);if(wl>0.){vec2 wu=wl>1.5?vec2(.32323,.47056)+u*vec2(.35355,.46506):u;vec2 as=vec2(2.357,1.);float L=0.;vec2 q;
q=(wu-vec2(.3725,.10))*as;L+=1.1*exp(-dot(q,q)*9.);q=(wu-vec2(.627,.10))*as;L+=1.1*exp(-dot(q,q)*9.);q=(wu-vec2(.1875,.66))*as;L+=.8*exp(-dot(q,q)*22.);q=(wu-vec2(.8115,.66))*as;L+=.8*exp(-dot(q,q)*22.);q=(wu-vec2(.5,.78))*as;L+=.75*exp(-dot(q,q)*26.);
L*=.94+.10*n(vec2(t*1.6,seed));float g=dot(k,vec3(.3,.59,.11));vec3 nt=mix(vec3(g),k,.72)*vec3(.50,.53,.63);vec3 wm=mix(vec3(g),k,.8)*vec3(1.55,1.05,.66);k=mix(nt+nt*wm*L*.6,mix(nt,wm,min(L,1.)*.85),.75)*(1.-w)+k*w;}
k=mix(k,H,haze*(1.-w*.55));
o=vec4(k*c.a,c.a)*al;}`;
const IMG=gl&&prog(VQ,IFS);
const REL=gl&&prog(`in vec2 a;uniform vec4 B;uniform vec2 R,V;uniform vec3 C;out vec2 uv;void main(){uv=a;float r=max(abs(a.x-.52)/.50,(a.y-.80)/.22);float d=mix(4.1,3.0,smoothstep(.18,1.,r));
float s=(d/(d-C.x))/(d/(d-C.y));vec2 q=V+(a-vec2(.52,.47))*B.zw*s*B.x+vec2(C.z/(d-C.x),0.);q=q/R*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`,IFS);
const NX=96,NY=56;let qv,mv;
const GLOW=gl&&prog(VQ,`in vec2 uv;out vec4 o;uniform float al;uniform vec3 H;void main(){float d=length(uv-.5)*2.;float g=pow(max(0.,1.-d),2.2);o=vec4(H*g*al,0.);}`);
const FOG=gl&&prog(VQ,`in vec2 uv;out vec4 o;uniform float t,al,k,seed;uniform vec3 H;${NOISE}void main(){vec2 p=uv*vec2(3.2,1.1)*k+seed;p.x-=t*.035;vec2 w=vec2(n(p*1.3+t*.05),n(p*1.3+4.1));float f=.5*n(p*1.6+w)+.3*n(p*3.4-w+t*.03)+.2*n(p*7.+w);float e=smoothstep(0.,.45,uv.y)*smoothstep(1.,.6,uv.y);float a=smoothstep(.28,.78,f)*e*al;o=vec4(H*a,a);}`);
const A={},NAMES=['wall','gate','arch','street','far','hill','moon','cloud1','cloud2','cloud3','cloud4','cloud5','cloud6'];
/* k picture, x start, y height on screen, w width in screen heights, v drift in screen heights per second, z nearness, al opacity, n tone, f flipped */
const CL=[
 {k:'cloud5',x:.10,y:.30,w:1.25,v:.0042,z:.25,al:.90,n:.50},{k:'cloud6',x:.62,y:.24,w:1.30,v:.0048,z:.3,al:.90,n:.52},
 {k:'cloud2',x:.02,y:.10,w:.50,v:.0070,z:.5,al:.94,n:.70},{k:'cloud4',x:.36,y:.05,w:.44,v:.0062,z:.45,al:.92,n:.60},{k:'cloud1',x:.66,y:.13,w:.54,v:.0078,z:.55,al:.94,n:.72},{k:'cloud3',x:.86,y:.06,w:.42,v:.0066,z:.45,al:.92,n:.60},
 {k:'cloud6',x:.30,y:.40,w:1.05,v:.0110,z:.8,al:.96,n:.86},{k:'cloud5',x:.84,y:.45,w:1.15,v:.0120,z:.85,al:.96,n:.86}],
CF=[{k:'cloud1',x:.12,y:.42,w:.80,v:.0165,z:1.3,al:.30,n:1},{k:'cloud4',x:.55,y:.46,w:.74,v:.0150,z:1.2,al:.26,n:1},{k:'cloud3',x:.90,y:.40,w:.78,v:.0175,z:1.35,al:.28,n:1}];let ready=false;
const tex=(k,im)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);A[k]={x,w:im.naturalWidth,h:im.naturalHeight}};
let T0=1e9,Q=1,slow=0,W=1,H=1,D=1,P=0,tp=0,mx=0,mx0=0,my=0,my0=0,fbo,ft,fw=0,fh=0;
function size(){W=stage.clientWidth;H=stage.clientHeight;D=Math.max(1,Math.min(2,Math.max(devicePixelRatio||1,W>1700?1.25:1.5))*Q);cv.width=W*D;cv.height=H*D;fx.width=W*2;fx.height=H*2;x2.setTransform(2,0,0,2,0,0);
  if(!gl)return;fw=Math.ceil(W*.55*Q);fh=Math.ceil(H*.55*Q);if(ft)gl.deleteTexture(ft);ft=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ft);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,fw,fh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);fbo=fbo||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
const GR=[.32323,.47056,.35355,.46506];
const HZ=[.17,.20,.34];
function scene(t){
  const p=P,ph=W<700,CE=1.62;
  /* on wide screens the moon and the hill hang on the wall's own scale, so the still picture matches at any size */
  const wh=Math.max(H*(ph?.72:.80),W*1.04/2.357),wide=W/H>=1.2;
  /* camera position along the street; eases in at the gate and settles on the street */
  const c=mix(0,CE,sm(p,.02,.80)*.94+cl((p-.02)/.98)*.06);
  const vx=W/2-mx*6,vy=mix(H*(ph?.80:.815),H*(ph?.50:.50),sm(c,.45,1.25))-my*4;
  const persp=d=>d/(d-c),shift=d=>-mx*26*persp(d)/d;
  const q=(pr,x,y,w,h,f)=>{gl.useProgram(pr.p);gl.uniform4f(pr.u.B,x,y,w,h);gl.uniform2f(pr.u.R,W,H);f(pr.u);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  const img=(k,x,y,w,o={})=>{const a=A[k],h=o.h||w*a.h/a.w;if(x>W||y>H||x+w<0||y+h<0||(o.al??1)<=.003)return;gl.bindTexture(gl.TEXTURE_2D,a.x);q(IMG,x,y,w,h,u=>{gl.uniform1i(u.T,0);gl.uniform1f(u.t,t);gl.uniform1f(u.al,o.al??1);gl.uniform1f(u.haze,o.haze||0);gl.uniform1f(u.dark,o.dark??1);gl.uniform1f(u.warm,o.warm??1);gl.uniform1f(u.seed,o.seed||0);gl.uniform1f(u.wl,o.wl||0);gl.uniform3f(u.H,...HZ);gl.uniform4f(u.F,...(o.F||[0,0,0,0]));gl.uniform2f(u.Fr,...(o.Fr||[0,0]))})};
  const glow=(x,y,r,a,h=[1,.50,.16])=>q(GLOW,x-r,y-r,r*2,r*2,u=>{gl.uniform1f(u.al,a);gl.uniform3f(u.H,...h)});
  const fog=(y,h,a,k,seed)=>a>.01&&q(FOG,0,y,W,h,u=>{gl.uniform1f(u.t,t);gl.uniform1f(u.al,a);gl.uniform1f(u.k,k*W/H*.6);gl.uniform1f(u.seed,seed);gl.uniform3f(u.H,.36,.42,.60)});
  const fl=s=>.86+.09*Math.sin(t*2.1+s)+.05*Math.sin(t*3.7+s*2);
  /* sky at lower resolution */
  gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,fw,fh);const inC=sm(c,1.0,1.4);
  const br=.80+.12*Math.sin(t*.39)+.08*Math.sin(t*.24+1),mk=sm(c,.2,1.6),mr=(wide?wh*mix(.2188,.205,mk):(ph?mix(.115,.095,mk):.175)*H)*(1+.012*Math.sin(t*.39)),mX=(wide?W/2-wh*mix(.6687,.72,mk):(ph?.5:mix(.205,.175,mk))*W)-mx*5,mY=(wide?mix(H*.815-wh*.7125,H*.20,mk):mix(ph?.275:.245,ph?.15:.20,mk)*H)-my*3;
  q(SKY,0,H,W,-H,u=>{gl.uniform2f(u.S,fw,fh);gl.uniform2f(u.M,mX/W,1-mY/H);gl.uniform1f(u.t,t);gl.uniform1f(u.r,mr/H);gl.uniform1f(u.br,br)});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);
  const pic=(k,x,y,w,al,tone,moon)=>{const a=A[k],h=w*a.h/a.w;if(x>W||x+w<0||y>H||y+h<0||al<.01)return;gl.bindTexture(gl.TEXTURE_2D,a.x);q(PIC,x,y,w,h,u=>{gl.uniform1i(u.T,0);gl.uniform1f(u.al,al);gl.uniform1f(u.tone,tone);gl.uniform1f(u.moon,moon);gl.uniform3f(u.M,mX,mY,mr)})};
  /* clouds drift one way and come back round; the scroll spreads them apart, nearer ones more */
  const clouds=(l,al=1)=>{for(const o of l){if(ph&&(o.k=='cloud2'||o.k=='cloud6'&&o.z<.5))continue;const S=ph?H*.72:H,g=1+c*.22*o.z,w=o.w*S*g,sp=W+w*1.1;let x=((o.x*sp+t*o.v*H)%sp)-w*1.05;x+=(x+w/2-W/2)*c*.16*o.z-mx*14*o.z;pic(o.k,x,o.y*H-c*H*(ph?.05:.01)*o.z-w*.12-my*5*o.z,w,o.al*al,o.n,0)}};
  const sky=()=>{gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,ft);q(BLT,0,0,W,H,u=>gl.uniform1i(u.T,0));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const e=mr*A.moon.w/A.moon.w*1.0137;pic('moon',mX-e,mY-e,e*2,1,1,1);clouds(CL)};
  sky();
  /* the city on its hill, seen over the wall */
  const ww=wh*2.357,sw=persp(1),wallOn=c<.93,out=sm(sw,6.2,8.6);
  if(c<.9){const s=1+c*.16,w=(wide?wh*3.083:Math.max(W*1.36,H*(ph?1.45:1.5)))*s,ax=ph?.5:.735,x=(wide?W/2+wh*.5327:W*ax)-w*.515+shift(6),y=(wide?H*.815-wh*.70:H*(ph?.39:.255))-c*c*H*.42-w*.558*.05;
    img('hill',x,y,w,{haze:.20,dark:.90,seed:3});glow(x+w*.515,y+w*.14,w*.20,.30*fl(3));clouds(CF,1-sm(c,.5,.85));fog(y+w*.20,H*.50,.35,1.1,2)}
  /* street level */
  const ve=persp(1)>0?1:1;
  if(c>=0){const sf=persp(10)/(10/(10-CE)),w=Math.max(W*1.25,H*2.1)*sf,y=vy-w*.5581*.30;if(c>.55)img('far',vx-w*.5+shift(10),y,w,{haze:.42,dark:.72,seed:9,al:1});
    const hz=mix(.30,.05,sm(c,.3,1.3));
    const st0=Math.max(W*1.34,H*(ph?1.94:1.74)),zs=mix(.56,1,sm(c,0,.95)),st=st0*zs*(4.1/(4.1-c))/(4.1/(4.1-CE)),sx=vx-st*.52+shift(4),sy=vy-st*.558*.47;
    if(c<.9){const gx=vx+shift(1),gw2=ww*sw*.094;gl.enable(gl.SCISSOR_TEST);const oy=vy-wh*sw*.185,oh=wh*sw*.345;gl.scissor(Math.max(0,(gx-gw2/2)*D),Math.max(0,(H-oy-oh)*D),Math.max(1,gw2*D),Math.max(1,oh*D));
      sky();const f2=Math.max(W*.9,H*1.5);img('far',vx-f2*.5,vy-f2*.5581*.28,f2,{haze:.40,dark:.75,seed:9})}
    gl.bindVertexArray(mv);gl.bindTexture(gl.TEXTURE_2D,A.street.x);gl.useProgram(REL.p);{const u=REL.u;gl.uniform4f(u.B,zs,0,st0,st0*.558);gl.uniform2f(u.R,W,H);gl.uniform2f(u.V,vx,vy);gl.uniform3f(u.C,c,CE,-mx*26);gl.uniform1i(u.T,0);gl.uniform1f(u.t,t);gl.uniform1f(u.al,1);gl.uniform1f(u.haze,hz);gl.uniform1f(u.dark,1);gl.uniform1f(u.warm,1);gl.uniform1f(u.seed,1);gl.uniform1f(u.wl,0);gl.uniform3f(u.H,...HZ);gl.uniform4f(u.F,0,0,0,0);gl.uniform2f(u.Fr,0,0)}gl.drawElements(gl.TRIANGLES,NX*NY*6,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(qv);glow(sx+st*.52,sy+st*.558*.30,st*.17,.34*fl(1));
    fog(sy+st*.5581*.42,st*.5581*.5,mix(.55,.28,sm(c,.4,1.4)),1.4,5);
    gl.disable(gl.SCISSOR_TEST)}
  /* gate tunnel */
  if(c<1.47&&c>.35){const d=1.5,s=persp(d),aw=Math.max(W*.50,H*.92)*s,ah=aw*.558,al=sm(c,.35,.5)*(1-sm(c,1.27,1.42)),ax=vx-aw*.5045+shift(d),ay=vy-ah*.61;
    img('arch',ax,ay,aw,{al,dark:mix(.55,.95,sm(c,.5,1)),seed:4,F:[.117,.265,.882,.265],Fr:[.018,.06]});
    if(al>.2){glow(ax+aw*.12,ay+ah*.29,aw*.12,.55*al*fl(4));glow(ax+aw*.882,ay+ah*.29,aw*.12,.55*al*fl(6))}}
  /* the wall */
  if(wallOn&&out<1){const w=ww*sw,h=wh*sw,x=vx-w*.5005+shift(1),y=vy-h*.735,al=1-out,F=[.3725,.072,.627,.072],Fr=[.024,.075];
    glow(x+w*.3725,y+h*.08,h*.42,.50*al*fl(0));glow(x+w*.627,y+h*.08,h*.42,.50*al*fl(2));
    img('wall',x,y,w,{al,dark:1.04,F,Fr,wl:1});img('gate',x+w*GR[0],y+h*GR[1],w*GR[2],{h:h*GR[3],al,dark:1.04,wl:2});
    glow(x+w*.5,y+h*.78,h*.20,.22*al*fl(5));glow(x+w*.3725,y+h*.07,h*.15,.5*al*fl(0));glow(x+w*.627,y+h*.07,h*.15,.5*al*fl(2));for(const[u,s]of[[.1875,4],[.8115,7]])glow(x+w*u,y+h*.655,h*.13,.40*al*fl(s));
    fog(y+h*.72,h*.55,.75*al,1.2,8)}
  fog(H*.62,H*.5,mix(.35,.5,inC),1.1,11);
  return c}
const BLT=gl&&prog(VQ,`in vec2 uv;out vec4 o;uniform sampler2D T;void main(){o=texture(T,uv);}`);
const E=Array.from({length:innerWidth<700?30:64},()=>({x:Math.random(),y:Math.random(),v:.0005+Math.random()*.0014,s:1+Math.random()*2.6,p:Math.random()*9,z:.5+Math.random()}));
let last=0;
function tick(ms){requestAnimationFrame(tick);const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;if(scrollY>run.offsetHeight+50)return;
  if(ms>T0+4000&&dt>.030)slow++;else slow=Math.max(0,slow-1);if(slow>90&&Q>.6){Q-=.2;slow=0;size()}
  const t=calm?30:ms/1000+20;tp=cl(scrollY/Math.max(1,run.offsetHeight-H));P+=(tp-P)*(calm?1:1-Math.exp(-dt*7));if(window.__p!=null)P=window.__p;
  mx+=((calm?0:mx0)-mx)*.05;my+=((calm?0:my0)-my)*.05;
  
  if(!ready)still.style.transform=`scale(${1+P*2.2})`;
  const c=ready?scene(t):0,a=1-sm(P,.06,.22),k=sm(P,.74,.92),ph=W<700;
  Ta.style.opacity=a;Ta.style.visibility=a<.01?'hidden':'';Ta.style.transform=`translate(-50%,${-(1-a)*60}px) scale(${1+(1-a)*.25})`;
  $('#hint').style.opacity=1-sm(P,.01,.06);
  const b=sm(P,.86,.97);Tb.style.opacity=b;Tb.style.visibility=b<.01?'hidden':'visible';Tb.style.transform=`translate(-50%,${(1-b)*40}px)`;
  for(const[e,s]of[[L,-1],[R,1]]){e.style.visibility=k<.005?'hidden':'visible';e.style.transform=`translate3d(${s*(1-k)*W*.5-mx*22}px,${(1-k)*30}px,0) rotate(${s*(1-k)*6}deg)`}
  x2.clearRect(0,0,W,H);if(!calm){const rush=Math.abs(tp-P)*40;for(const e of E){e.y-=e.v*(1+rush*.4);const dx=e.x-.5,dy=e.y-.55;e.x+=dx*rush*.004*e.z;if(e.y<0||e.x<0||e.x>1){e.y=1;e.x=Math.random()}x2.globalAlpha=.35+.6*Math.abs(Math.sin(t*2.2+e.p));x2.fillStyle=e.p>5?'#ff7a24':'#ffc25e';{const X=(e.x+Math.sin(t*.6+e.p)*.012)*W,Y=e.y*H;const al=x2.globalAlpha;x2.globalAlpha=al*.22;x2.beginPath();x2.arc(X,Y,e.s*2.4,0,7);x2.fill();x2.globalAlpha=al;x2.beginPath();x2.ellipse(X,Y,e.s*.55,e.s*.95,Math.sin(t+e.p)*.6,0,7);x2.fill()}}}
}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx0=e.clientX/innerWidth*2-1;my0=e.clientY/innerHeight*2-1}},{passive:true});
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw||innerWidth>900){rw=innerWidth;size()}});
size();if(gl){qv=gl.createVertexArray();gl.bindVertexArray(qv);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
{const P=[],I=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)P.push(i/NX,j/NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;I.push(a,b,a+1,a+1,b,b+1)}mv=gl.createVertexArray();gl.bindVertexArray(mv);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(P),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(qv)}
Promise.all(NAMES.map(async k=>{const i=new Image();i.src=dir+k+'.webp';await i.decode();tex(k,i)})).then(()=>{ready=true;T0=performance.now();window.__ok=1;requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.add('ready')))}).catch(e=>console.warn('Gate scene stays a still picture:',e));
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;stage.classList.remove('ready')})}
requestAnimationFrame(tick);
})();
