/* He Who Remembers, over the front page. A port of the game's title scene (TitleScene.swift, TitleScene.metal):
   the same painted body bent on a grid, the same fifteen eyes and twenty-two lids, Skargath behind his shoulder.
   Everything around the two of them is plain pictures in the page. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const box=document.getElementById('rem'),cv=document.getElementById('remgl');
const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return;
const V=`#version 300 es
precision highp float;
in vec2 a;uniform vec4 place,src,titan,beast;uniform vec2 view,centre,reach;uniform float t;uniform int body;out vec2 uv,loc;
float ramp(float a,float b,float x){float k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}
vec2 turn(vec2 p,vec2 c,float g){p-=c;float s=sin(g),k=cos(g);return vec2(p.x*k-p.y*s,p.x*s+p.y*k)+c;}
vec2 man(vec2 p){
 float lean=titan.x,near=titan.y,br=titan.z,head=titan.w,jaw=beast.x,arm=beast.y;vec2 o=p;
 float chin=ramp(462.,505.,o.y)*(1.-ramp(560.,625.,o.y))*(1.-ramp(62.,112.,abs(o.x-440.)));p.y+=jaw*20.*chin;
 float sk=1.-ramp(.72,1.3,length((o-vec2(440,320))/vec2(168,290)));p=mix(p,turn(p,vec2(440,600),head),sk);
 vec2 ch=(o-vec2(440,680))/vec2(300,250);p+=(o-vec2(440,760))*exp(-dot(ch,ch))*br*.028;p.y-=br*7.*ramp(820.,430.,o.y);
 float st=ramp(540.,820.,o.y)*ramp(285.,215.,o.x);p=mix(p,turn(p,vec2(180,540),arm*.075),st);
 p.x+=sin(t*.9+1.)*5.*ramp(560.,760.,o.y)*ramp(690.,790.,o.x);
 float fi=ramp(880.,1060.,o.y)*ramp(455.,520.,o.x);p+=vec2(sin(t*1.1+o.x*.012)*5.,-13.*max(0.,sin(t*2.6-o.x*.021)))*fi;
 float cl=ramp(640.,860.,o.y)*(1.-ramp(40.,75.,abs(o.x-250.)))+ramp(640.,790.,o.y)*(1.-ramp(30.,60.,abs(o.x-715.)));p.x+=sin(t*1.7+o.y*.03)*7.*cl;
 float h=clamp((1040.-o.y)/900.,0.,1.15),hi=h*h;p=turn(p,vec2(440,1160),lean*.075*h);p.x+=lean*22.*hi;
 p=vec2(440,1040)+(p-vec2(440,1040))*(1.+near*.13*h);p.y+=near*60.*hi;return p;}
vec2 drake(vec2 p){
 float jaw=beast.z;vec2 o=p;float m=1.-ramp(.7,1.15,length((o-vec2(290,680))/vec2(170)));m*=ramp(500.,590.,o.y+(o.x-250.)*.35);
 p=mix(p,turn(p,vec2(430,500),-jaw*.2),m);float n=ramp(860.,260.,o.y)*ramp(800.,470.,o.x);
 p=turn(p,vec2(690,820),(sin(t*.62)*.045+beast.w*.05)*n);p.y+=sin(t*.9+o.x*.006)*9.*n;
 float w=ramp(660.,760.,o.x)*ramp(640.,420.,o.y)+ramp(150.,60.,o.x)*ramp(260.,150.,o.y);return mix(p,turn(p,vec2(760,620),sin(t*1.05)*.085),w);}
void main(){uv=mix(src.xy,src.zw,a);bool r=reach.x>0.;vec2 p,q;
 if(body==0){p=r?centre:mix(vec2(20.548,41.096),vec2(900,1160.96),a);q=man(p);}else{p=r?centre:a*vec2(900,889);q=drake(p);}
 vec2 d=r?(a-.5)*reach:vec2(0);loc=r?(body==0?p+d:a):(body==0?p:a);q+=d;vec2 s=(place.xy+q*place.z)/view;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0,1);}`;
const F=`#version 300 es
precision highp float;
in vec2 uv,loc;uniform sampler2D art,shut,map;uniform float lid,flash,alpha;uniform vec3 tint;uniform int paint;out vec4 o;
float ramp(float a,float b,float x){float k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}
vec4 lids(vec2 p,out float hid){hid=0.;vec2 q=(p*1.946667-vec2(640,440))/vec2(460,360);if(lid<.01||q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(0);
 vec4 c=texture(shut,q);vec2 e=(texture(map,q).rg*255.-128.)/85.;float g=mix(-1.25,1.12,lid)+.22*(1.-e.x*e.x)*(1.-lid);
 float ov=1.-ramp(-.05,.05,e.y-g);hid=c.a*ov;float ln=1.-ramp(.02,.16,abs(e.y-g));c.rgb*=1.-.75*ln*(lid<.98?1.:0.);return c*ov;}
void main(){float hid;
 if(paint==0){o=texture(art,uv);o.rgb*=tint;o.rgb+=o.rgb*flash*vec3(.9,1.,1.35);}
 else if(paint==1){vec4 c=texture(art,uv),l=lids(loc,hid);c=l+c*(1.-hid);float b=ramp(620.,1080.,loc.y);c.rgb*=mix(vec3(1.04),vec3(.42,.44,.55),b);c.rgb+=c.rgb*flash*vec3(.8,.9,1.3);o=c;}
 else if(paint==2){lids(loc,hid);o=texture(art,uv)*(1.-hid);}
 else if(paint==3){float f=pow(max(0.,1.-length(loc*2.-1.)),1.7);o=vec4(tint*f*alpha,0);}
 else{vec2 q=uv*2.-1.;float r=length(vec2(q.x*(1.+(q.y<0.?-q.y:0.)),q.y));float k=1.-ramp(.72,1.,r);o=vec4(mix(vec3(.02,.02,.05),tint,1.-ramp(.5,.72,r)),1)*k*alpha;}}`;
const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}
gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);
const u=new Proxy({},{get:(c,k)=>c[k]??(c[k]=gl.getUniformLocation(p,k))});
const NX=44,NY=56,v=[],ix=[];for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++)v.push(x/NX,y/NY);
for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=y*(NX+1)+x;ix.push(i,i+1,i+NX+1,i+1,i+NX+2,i+NX+1)}
const Q=v.length/2;v.push(0,0,1,0,0,1,1,1);ix.push(Q,Q+1,Q+2,Q+1,Q+3,Q+2);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(u.art,0);gl.uniform1i(u.shut,1);gl.uniform1i(u.map,2);
const load=async(n,pre=true)=>{const i=new Image;i.src='/assets/v4/rem/'+n;await i.decode();const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,pre?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 if(pre)gl.generateMipmap(gl.TEXTURE_2D);return t};
const R=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const LOOK=[[0,0,0],[.8,0,0],[.95,-1,0],[1.8,-1,.1],[2.05,1,.2],[3,1,.1],[3.2,0,0],[4,0,0],[4.2,-.7,.9],[4.8,-.6,.9],[5,.8,.9],[5.6,.7,.9],[5.8,0,1],[6.8,0,1],[7,.9,-.7],[7.7,.9,-.6],[7.9,0,0],[9,0,0]];
const LEAN=[[0,0,0],[1,-.75,.1],[2.1,-.85,.15],[3.2,.8,.1],[4.2,.7,.2],[5.3,0,1],[6.9,.05,1],[8.1,0,0],[9,0,0]];
const pass=(k,t)=>{for(let i=1;i<k.length;i++)if(t<k[i][0]){const w=R(k[i-1][0],k[i][0],t);return[k[i-1][1]+(k[i][1]-k[i-1][1])*w,k[i-1][2]+(k[i][2]-k[i-1][2])*w]}return[0,0]};
const EYES=[[399.33,293.37,10.84],[469.93,290.9,11.87],[441.28,335.35,13.36],[378.5,351.98,9.81],[495.56,352.85,11.1],[415.62,376.64,10.32],[509.89,312.05,6.19],[468.74,379.98,6.97],[384.64,396.28,6.71],[359.52,318.34,8.52],[444.59,394.13,3.1],[515.36,387.99,3.61],[478.75,322.54,4.39],[438.79,273.74,4.39],[453.26,367.32,2.58]];
const DROPS=[[150,1000,0,3,0],[188,1075,.4,2.5,0],[203,995,.7,2.8,0],[166,1005,.2,2.2,0],[214,985,.55,3.4,0],[412,575,0,4.3,1],[480,570,.5,3.7,1],[505,540,.3,5.1,1],[445,540,.75,4.6,1]];
let w=0,h=0,k=1,man=[0,0,1],drake=[0,0,1];
/* the page says where they stand: two empty boxes the scene is fitted to */
const fit=()=>{const b=cv.getBoundingClientRect();w=b.width;h=b.height;k=Math.min(devicePixelRatio||1,w>700?1.5:2);cv.width=w*k;cv.height=h*k;gl.viewport(0,0,cv.width,cv.height);
 const at=(id,W)=>{const r=document.getElementById(id).getBoundingClientRect();return[r.left-b.left,r.top-b.top,r.width/W]};man=at('remman',900);drake=at('remdrake',900)};
const gaze=[0,0],want=[0,0];let last=-99,seen=false,T=null,raf=0,t0=0,used=0;
const eye=(x,y)=>{const b=cv.getBoundingClientRect(),cx=b.left+man[0]+440*man[2],cy=b.top+man[1]+340*man[2];want[0]=Math.max(-1,Math.min(1,(x-cx)/(w*.32)));want[1]=Math.max(-1,Math.min(1,(y-cy)/(h*.4)))};
addEventListener('pointermove',e=>seen&&!calm&&eye(e.clientX,e.clientY),{passive:true});
document.getElementById('remman').addEventListener('click',e=>{if(calm)return;eye(e.clientX,e.clientY);last=t0;box.classList.remove('roar');void box.offsetWidth;box.classList.add('roar')});
const quad=()=>gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,NX*NY*12),mesh=()=>gl.drawElements(gl.TRIANGLES,NX*NY*6,gl.UNSIGNED_SHORT,0);
const tex=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)};
const draw=t=>{
 for(const i of[0,1])gaze[i]+=(want[i]-gaze[i])*.08;
 const turn=t%9,lk=pass(LOOK,turn),ln=pass(LEAN,turn),own=1-Math.min(1,Math.abs(gaze[0])*1.4),oy=1-Math.min(1,Math.abs(gaze[1])*1.4);
 const ex=lk[0]*own+gaze[0],ey=lk[1]*oy+gaze[1],lean=ln[0]*.85+Math.sin(t*.7)*.14+gaze[0]*.55;let near=ln[1],lid=0,jaw,sx=0,sy=0;
 for(const b of[1.92,3.9,6.75,6.98])lid=Math.max(lid,R(b-.09,b,turn)*(1-R(b+.07,b+.19,turn)));
 jaw=near*.9+.12*Math.sin(t*1.9);const s=t-last;
 if(s>=0&&s<2){const f=R(0,.25,s)*(1-R(1.4,2,s));near=Math.max(near,f*1.15);jaw=Math.max(jaw,1.7*f);sx=Math.sin(s*61)*6*f;sy=Math.cos(s*53)*4*f;lid=Math.max(lid,R(0,.08,s)*(1-R(.35,.6,s)))}
 const z=t%9,bolt=Math.max(R(.53,.58,z)*(1-R(.6,.68,z)),R(.72,.75,z)*(1-R(.78,1.05,z))*.8),dj=.35+.35*Math.sin(t*1.1)+R(.5,.62,z)*(1-R(1.6,2.2,z))*.9;
 box.style.setProperty('--bolt',bolt.toFixed(3));box.style.setProperty('--gx',gaze[0].toFixed(3));box.style.setProperty('--gy',gaze[1].toFixed(3));
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(u.view,w,h);gl.uniform1f(u.t,t%3600);gl.uniform1f(u.lid,lid);gl.uniform1f(u.flash,bolt*.55);
 gl.uniform4f(u.titan,lean,near,Math.sin(t*1.25),lean*.1+Math.sin(t*.9)*.025);gl.uniform4f(u.beast,jaw,Math.sin(t*.8+.6)+lean*.6,dj,Math.sin(t*.37)+gaze[0]);
 tex(1,T.lids);tex(2,T.map);
 /* Skargath */
 gl.uniform1i(u.body,1);gl.uniform4f(u.place,drake[0]+gaze[0]*-8,drake[1]+gaze[1]*-4,drake[2],0);gl.uniform4f(u.src,0,0,1,1);gl.uniform2f(u.reach,0,0);
 gl.uniform1i(u.paint,0);gl.uniform3f(u.tint,.66,.66,.78);tex(0,T.dragon);mesh();
 gl.uniform1i(u.paint,3);const glow=(x,y,r,a,b=1)=>{gl.uniform2f(u.centre,x,y);gl.uniform2f(u.reach,r,r);gl.uniform1f(u.alpha,a);quad()};
 gl.uniform3f(u.tint,.62,.22,1);const g=x=>.75+.25*Math.sin(t*2.7+x);glow(325,400,170,.8*g(325));glow(172,398,130,.7*g(172));glow(300,580,280,.55*(.4+dj));
 gl.uniform3f(u.tint,.5,.16,.9);for(let i=0;i<9;i++){const q=(t*.55+i/9)%1;glow(215-q*150,640+q*60+Math.sin(i*4+t)*30,60+q*130,(1-q)*.3*dj)}
 /* He Who Remembers */
 gl.uniform1i(u.body,0);const mx=man[0]+gaze[0]*-14+sx,my=man[1]+gaze[1]*-7+sy;gl.uniform4f(u.place,mx,my,man[2],0);gl.uniform2f(u.reach,0,0);gl.uniform1i(u.paint,1);tex(0,T.body);mesh();
 gl.uniform1i(u.paint,2);tex(0,T.irises);gl.uniform2f(u.reach,30.82,30.82);
 EYES.forEach((e,i)=>{const tw=Math.sin(t*7+i*2.4)>.97?.25:0;gl.uniform2f(u.centre,e[0]+ex*e[2]+tw,e[1]+ey*e[2]*.62);gl.uniform4f(u.src,i/15,0,(i+1)/15,1);quad()});
 gl.uniform1i(u.paint,4);gl.uniform4f(u.src,0,0,1,1);for(const[x,y,q,ev,sp]of DROPS){const c=(t/ev+q)%1,f=c*c;gl.uniform4f(u.place,mx,my+f*(sp?330:265)*man[2],man[2],0);gl.uniform2f(u.centre,x,y);const W=sp?6:11;gl.uniform2f(u.reach,W,W*(1.5+f*1.6));
  gl.uniform3f(u.tint,...(sp?[.8,.84,.84]:[.14,.3,.72]));gl.uniform1f(u.alpha,R(0,.06,c)*(1-R(.9,1,c))*(sp?.85:1));quad()}};
const tick=n=>{raf=0;if(!seen||document.hidden){used=0;return}const d=used?Math.min(.05,(n-used)/1000):0;used=n;t0+=d;draw(t0);raf=requestAnimationFrame(tick)};
const go=()=>{if(!calm&&T&&seen&&!raf)raf=requestAnimationFrame(tick)};
let asked=false;const open=async()=>{if(asked)return;asked=true;try{const[body,irises,lids,map,dragon]=await Promise.all([load('remembering.webp'),load('irises.webp'),load('lids.webp'),load('lid-map.png',false),load('dragon.webp')]);
 T={body,irises,lids,map,dragon};fit();draw(0);box.classList.add('alive');go()}catch(e){console.warn('Remembering stays a picture',e)}};
new IntersectionObserver(e=>e[0].isIntersecting&&open(),{rootMargin:'900px'}).observe(box);
new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()}).observe(box);
document.addEventListener('visibilitychange',go);new ResizeObserver(()=>T&&(fit(),draw(t0))).observe(cv);
cv.addEventListener('webglcontextlost',()=>{T=null;box.classList.remove('alive')});
})();
