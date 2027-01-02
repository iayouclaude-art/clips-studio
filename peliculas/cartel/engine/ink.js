// Render "cómic nocturno": sombreado por bandas + línea de tinta en pantalla + aerógrafo (AO) + bloom + gradación.
import * as T from 'three';
export const U={uTime:{value:0},uPaint:{value:null},uKeyV:{value:new T.Vector3(0,1,0)},uRim:{value:new T.Color(0,0,0)},uRimDir:{value:new T.Vector3(0,.4,-1)},
  tInfo:{value:null},uRes:{value:new T.Vector2(1080,1920)},uFlash:{value:0},uReflT:{value:null},uReflM:{value:new T.Matrix4()},uReflOn:{value:0},uSunC:{value:new T.Color(0,0,0)},uSunV:{value:new T.Vector3(0,1,0)},uSunW:{value:new T.Vector3(.54,.72,-.45)},uAmb:{value:new T.Vector2(1,1)},uCS:{value:0},uTn:{value:new T.Vector4(0,.368,.10,.30)},uSh:{value:new T.Color(1,1,1)}};
let _id=300,_hd=0;export const nid=()=>{_id=_id>=1398?301:_id+1;return _id};
// ids de detalle menudo (cadenas, flores, ventanas): trazo fino
let _td=1400;export const tid=()=>{_td=_td>=1988?1401:_td+1;return _td};
// ids de personajes: fracción .25 = trazo más grueso
export const hid=()=>{_hd=(_hd%250)+1;return _hd+.25};
// --- textura de pintura (manchas + pincel), repetible
export function paintTexture(S=512,seed=7){let s=seed;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,S,S);
  const wrap=(x,y,r,f)=>{for(const dx of[-S,0,S])for(const dy of[-S,0,S])if(x+dx>-r&&x+dx<S+r&&y+dy>-r&&y+dy<S+r){g.save();g.translate(x+dx,y+dy);f();g.restore()}};
  for(let i=0;i<260;i++){const r=20+R()*70,v=R()<.5?0:255,a=.02+R()*.05,x=R()*S,y=R()*S;wrap(x,y,r,()=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(${v},${v},${v},${a})`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)})}
  for(let i=0;i<900;i++){const L=18+R()*70,w=1+R()*5,v=R()<.55?0:255,a=.03+R()*.07,x=R()*S,y=R()*S,an=-.5+R()*.5+(R()<.15?1.4:0);wrap(x,y,L,()=>{g.rotate(an);g.strokeStyle=`rgba(${v},${v},${v},${a})`;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(-L/2,0);g.quadraticCurveTo(0,R()*8-4,L/2,0);g.stroke()})}
  for(let i=0;i<70;i++){const L=10+R()*46,x=R()*S,y=R()*S,an=R()*6.3,v=R()<.72?0:255;wrap(x,y,L,()=>{g.rotate(an);g.strokeStyle=`rgba(${v},${v},${v},${.10+R()*.16})`;g.lineWidth=.8+R()*1.3;g.lineCap='round';g.beginPath();g.moveTo(-L/2,0);g.lineTo(L/2,R()*5-2.5);g.stroke()})}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=2;return t}
const VP=`attribute float aId;varying float vId;varying vec3 vObj;varying float vDep;varying vec3 vWp;uniform float uIdBase;\n`;
const FP=`layout(location=1) out highp vec4 gInfo;
uniform sampler2D uPaint;uniform float uPaintAmt,uPaintSc,uGloss,uGlow,uIdBase,uCel,uRimAmt,uWet,uEdge,uFlt;uniform vec3 uKeyV,uRim,uRimDir,uSunC,uSunV,uSunW;uniform vec2 uAmb;uniform float uFlash,uTime,uCS;uniform vec4 uTn;uniform vec3 uSh;
varying float vId;varying vec3 vObj;varying float vDep;varying vec3 vWp;
#ifdef REFL
uniform sampler2D uReflT;uniform mat4 uReflM;uniform float uReflOn,uRefl,uPud;
#endif
#ifdef DECAL
uniform sampler2D uDecal;uniform mat4 uDecM;uniform vec4 uDecR;uniform float uDecMode;
#endif
float celR(float l){float a=smoothstep(.04,.12,l),b=smoothstep(.17,.30,l),c=smoothstep(.46,.68,l),d=smoothstep(1.1,1.6,l);return .03+.115*a+.235*b+.40*c+.45*d;}
`;
export function inkMat(o={}){
  const m=new T.MeshLambertMaterial({color:o.color??0xffffff,vertexColors:o.vc??true,map:o.map||null,side:o.side??T.FrontSide,alphaTest:o.alphaTest||0,transparent:false});
  const u={uPaintAmt:{value:o.paint??.32},uPaintSc:{value:o.psc??1.1},uGloss:{value:o.gloss||0},uGlow:{value:o.glow||0},uIdBase:{value:o.id||0},uCel:{value:o.cel??.18},uEdge:{value:o.edge??.16},uRimAmt:{value:o.rim??0},uWet:{value:0},uFlt:{value:o.flt??0}};
  if(o.decal){m.defines={...(m.defines||{}),DECAL:1};u.uDecal={value:o.decal.tex};u.uDecM={value:o.decal.mat||new T.Matrix4()};u.uDecR={value:o.decal.range};u.uDecMode={value:o.decal.mode||0}}
  if(o.refl){m.defines={...(m.defines||{}),REFL:1};u.uRefl={value:o.refl};u.uPud={value:o.pud||0}}
  m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uPaint:U.uPaint,uKeyV:U.uKeyV,uRim:U.uRim,uRimDir:U.uRimDir,uFlash:U.uFlash,uTime:U.uTime,uSunC:U.uSunC,uSunV:U.uSunV,uSunW:U.uSunW,uAmb:U.uAmb,uCS:U.uCS,uTn:U.uTn,uSh:U.uSh,uReflT:U.uReflT,uReflM:U.uReflM,uReflOn:U.uReflOn});
    s.vertexShader=VP+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vObj=position;\n#ifdef USE_INSTANCING\n vObj=(instanceMatrix*vec4(position,1.)).xyz;\n#endif\n vId=aId;')
      .replace('#include <project_vertex>','#include <project_vertex>\n vDep=-mvPosition.z;{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vWp=(modelMatrix*wq).xyz;}');
    s.fragmentShader=FP+s.fragmentShader
      .replace('#include <lights_lambert_fragment>',`
  #ifdef DECAL
  {vec3 dp=(uDecM*vec4(vObj,1.)).xyz;vec2 du;float ok=1.;
   if(uDecMode<.5){float an=atan(dp.x,dp.z);du=vec2((an-uDecR.x)/(uDecR.y-uDecR.x),(dp.y-uDecR.z)/(uDecR.w-uDecR.z));}
   else{du=vec2((dp.x-uDecR.x)/(uDecR.y-uDecR.x),(dp.y-uDecR.z)/(uDecR.w-uDecR.z));ok=step(0.,dp.z);}
   if(ok>.5&&du.x>0.&&du.x<1.&&du.y>0.&&du.y<1.){vec4 dc=textureLod(uDecal,du,0.);diffuseColor.rgb=diffuseColor.rgb*(1.-dc.a)+dc.rgb;}}
  #endif
  vec3 fn=normalize(cross(dFdx(vObj),dFdy(vObj)));vec2 pu=abs(fn.y)>.65?vObj.xz:(abs(fn.x)>.65?vObj.zy:vObj.xy);
  float pt=texture(uPaint,pu*uPaintSc+vId*.137).r;
  vec3 alb=diffuseColor.rgb*(1.+(pt-.5)*2.*uPaintAmt);diffuseColor.rgb=vec3(3.14159265);
  #include <lights_lambert_fragment>`)
      .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )','vec3 ptD=reflectedLight.directDiffuse;\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'))
      .replace(/vec3 outgoingLight = [^;]+;/,`
  float snl=dot(normalize(normal),uSunV);float csh=smoothstep(.10,.34,snl)*(1.-clamp(dot(reflectedLight.directDiffuse,vec3(.3333))/(max(snl,.001)*dot(uSunC,vec3(.3333))+1e-4),0.,1.));
  vec3 L=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse*uAmb.x;float lum=max(dot(L,vec3(.3,.55,.15)),1e-4);
  L*=mix(1.,celR(lum)/lum,uCel);{float m2=max(L.r,max(L.g,L.b))+1e-4;float k2=m2<.66?m2:.66+.40*(1.-exp(-(m2-.66)/.55));L*=k2/m2;}L*=1.-uCS*csh;
  // modo plano (como la referencia): color de luz tal cual y sombra neutra, con borde corto
  if(uTn.x>.5){vec3 sP=reflectedLight.directDiffuse-ptD;float sh=clamp(dot(sP,vec3(.3333))/(max(snl,.03)*dot(uSunC,vec3(.3333))+1e-4),0.,1.);float tn=smoothstep(uTn.z,uTn.w,snl)*smoothstep(.12,.88,sh);
   float up=dot(normalize(normal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));L=mix(uSh*uTn.y*mix(1.,.93+.07*up,uAmb.y),vec3(1.),mix(tn,1.,uFlt))+ptD;}
  vec3 vN=normalize(normal),vV=normalize(vViewPosition);
  vec3 hv=normalize(uKeyV+vV);float sp=smoothstep(.955,.975,dot(vN,hv))*uGloss+smoothstep(.80,.97,dot(vN,hv))*uGloss*.22;
  float fr=pow(1.-max(dot(vN,vV),0.),2.4);float rm=smoothstep(.28,.5,fr*(.35+.65*max(dot(vN,normalize(uRimDir)),0.)))*uRimAmt;
  {float eg=pow(1.-abs(dot(vN,vV)),1.7);alb*=1.-uEdge*eg;}
  vec3 outgoingLight=alb*L+totalEmissiveRadiance+alb*uGlow+sp*(L*.6+.12)+rm*uRim*(alb*.55+.45);
  #ifdef REFL
  {float pm=1.;if(uPud>.5){float q=texture(uPaint,vWp.xz*.055).r*.65+texture(uPaint,vWp.zx*.021+.3).r*.35;pm=.30+.70*smoothstep(.47,.53,q);outgoingLight*=mix(1.,.62,pm);}
   if(uReflOn>.5){vec4 rc=uReflM*vec4(vWp,1.);vec2 ru=rc.xy/rc.w;ru+=(texture(uPaint,vWp.xz*.6).rg-.5)*vec2(.012,.05)*(uPud>.5?1.6:.5);vec3 rr=vec3(0.);for(int i=-2;i<=2;i++)rr+=texture(uReflT,ru+vec2(0.,float(i)*.0055*(uPud>.5?2.2:1.))).rgb;rr*=.2;
    float f2=.16+.84*pow(1.-max(dot(vN,vV),0.),2.);outgoingLight=mix(outgoingLight,outgoingLight*.35+rr*1.05,clamp(uRefl*pm*f2,0.,1.));}}
  #endif`)
      .replace('#include <dithering_fragment>','#include <dithering_fragment>\n vec3 gn=normalize(normal);gInfo=vec4(gn.xy,vDep,floor((vId+uIdBase)*4.+.5)*.25+.06);')};
  m.customProgramCacheKey=()=>'ink'+(o.decal?1:0)+(o.refl?'r':'');return m}
// --- constructor de geometría estática fusionada
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_c=new T.Color();
export class Build{constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.d=[];this.uv=[];this.M=new T.Matrix4()}
  add(g,x,y,z,col,o={}){_e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');_m.compose(new T.Vector3(x,y,z),_q.setFromEuler(_e),new T.Vector3(o.sx||1,o.sy||1,o.sz||1)).premultiply(this.M);
    const P=g.attributes.position,N=g.attributes.normal,V=g.attributes.uv,b=this.p.length/3,nm=new T.Matrix3().getNormalMatrix(_m),v=new T.Vector3();const id=o.id??nid();
    const cf=typeof col==='function'?col:null;if(!cf)_c.set(col);
    for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);if(cf){_c.set(cf(v.x,v.y,v.z))}v.applyMatrix4(_m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(_c.r,_c.g,_c.b);this.d.push(id);V?this.uv.push(V.getX(k),V.getY(k)):this.uv.push(0,0)}
    if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(b+g.index.getX(k));else for(let k=0;k<P.count;k++)this.i.push(b+k);return this}
  box(w,h,d,x,y,z,col,o){return this.add(new T.BoxGeometry(w,h,d),x,y,z,col,o)}
  cyl(r,h,x,y,z,col,o={}){return this.add(new T.CylinderGeometry(o.r2??r,r,h,o.seg||16,1,!!o.open),x,y,z,col,o)}
  sph(r,x,y,z,col,o={}){return this.add(new T.SphereGeometry(r,o.seg||18,o.seg2||12),x,y,z,col,o)}
  tor(R,r,x,y,z,col,o={}){return this.add(new T.TorusGeometry(R,r,o.s1||8,o.s2||24,o.arc||Math.PI*2),x,y,z,col,o)}
  tube(pts,r,col,o={}){return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),o.n||24,r,o.seg||8),0,0,0,col,o)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aId',new T.Float32BufferAttribute(this.d,1));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setIndex(this.i);return g}
  mesh(mat,sh=true){const m=new T.Mesh(this.geo(),mat||inkMat());m.castShadow=m.receiveShadow=sh;return m}}
export function canvasTex(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(o.premul)t.premultiplyAlpha=true;if(o.nomip){t.generateMipmaps=false;t.minFilter=T.LinearFilter}if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping}t.userData={c,g};return t}
export function sign(w,h,tex,o={}){const m=new T.Mesh(new T.PlaneGeometry(w,h),inkMat({map:tex,vc:false,glow:o.glow||0,paint:o.paint??.15,id:nid(),side:o.side||T.FrontSide,alphaTest:o.alphaTest||0}));m.receiveShadow=true;return m}
// --- material para capas transparentes (lluvia, cristal, haces): prueba de profundidad contra el G-buffer
export function overMat(fs,vs,o={}){return new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:o.add?T.AdditiveBlending:T.NormalBlending,
  uniforms:{tInfo:U.tInfo,uRes:U.uRes,uTime:U.uTime,...(o.u||{})},
  vertexShader:`varying vec2 vUv;varying float vDep;varying vec3 vWp;varying vec3 vNv;varying vec3 vVv;uniform float uTime;\n${o.vh||''}\nvoid main(){vUv=uv;vec3 P=position;mat4 IM=mat4(1.);\n#ifdef USE_INSTANCING\nIM=instanceMatrix;\n#endif\n${vs||''}\nvec4 w=modelMatrix*IM*vec4(P,1.);vWp=w.xyz;vec4 mv=viewMatrix*w;vNv=normalize(normalMatrix*normal);vVv=-mv.xyz;vDep=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D tInfo;uniform vec2 uRes;uniform float uTime;varying vec2 vUv;varying float vDep;varying vec3 vWp;varying vec3 vNv;varying vec3 vVv;\n${o.fh||''}\nvoid main(){float gd=texture2D(tInfo,gl_FragCoord.xy/uRes).z;if(gd>.001&&vDep>gd+${(o.bias??.004).toFixed(4)})discard;\n${fs}\n}`})}
const FSQ=new T.OrthographicCamera(-1,1,1,-1,0,1);const QG=new T.PlaneGeometry(2,2);
const pass=(fs,u)=>new T.Mesh(QG,new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;\n'+fs}));
export class Ink{constructor(canvas,W,H,ss=1){this.W=W;this.H=H;const w=this.w=Math.round(W*ss),h=this.h=Math.round(H*ss);
    const r=this.r=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});r.setPixelRatio(1);r.setSize(W,H,false);r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.autoClear=false;r.info.autoReset=false;
    const HF={type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
    this.g=new T.WebGLRenderTarget(w,h,{...HF,count:2,depthBuffer:true});this.g.textures[1].minFilter=this.g.textures[1].magFilter=T.NearestFilter;
    this.cmp=new T.WebGLRenderTarget(w,h,{...HF,depthBuffer:false});const q=(k,f=HF)=>new T.WebGLRenderTarget(Math.ceil(w/k),Math.ceil(h/k),{...f,depthBuffer:false});
    this.ao=[q(3),q(3)];this.bl=[q(4),q(4),q(8),q(8),q(16),q(16)];
    U.tInfo.value=this.g.textures[1];U.uRes.value.set(w,h);U.uPaint.value=paintTexture();
    this.over=new T.Scene();const px={value:new T.Vector2(1/w,1/h)};this.look={ink:{value:2.35*ss*W/1080},ao:{value:.62},bloom:{value:.3},bar:{value:.085},vig:{value:.2},grain:{value:.016},exp:{value:1},sat:{value:1.08},lift:{value:new T.Vector3(.004,.004,.008)},fade:{value:0},tc:{value:1},wob:{value:.9*ss*W/1080},fog:{value:new T.Vector4(.05,.05,.12,0)},dof:{value:new T.Vector3(0,0,0)},scan:{value:0},red:{value:0},ca:{value:0}};
    const L=this.look,tI={value:this.g.textures[1]},tC={value:this.g.textures[0]};
    this.pAO=pass(`uniform sampler2D tI;uniform vec2 px;float hsh(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec4 c=texture2D(tI,vUv);if(c.z<=0.){gl_FragColor=vec4(0.);return;}float o=0.,R=clamp(.13/c.z,.006,.075);float a0=hsh(gl_FragCoord.xy)*6.28;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=a0+float(i)*2.399;vec2 d=vec2(cos(a),sin(a)*px.y/px.x)*R*sqrt(f);vec4 s=texture2D(tI,vUv+d);if(s.z<=0.)continue;float dz=c.z-s.z;float nd=1.-dot(c.xy,s.xy);o+=smoothstep(.008,.04,dz)*smoothstep(.60,.10,dz)*(.55+.45*smoothstep(.0,.6,nd));}gl_FragColor=vec4(o/14.,c.z,0.,1.);}`,{tI,px});
    const blur=(ch)=>`uniform sampler2D t;uniform vec2 d;void main(){${ch}}`;
    this.pAOb=pass(blur(`vec4 c=texture2D(t,vUv);float s=c.x*.3,w=.3;for(int i=1;i<=3;i++){for(int k=-1;k<=1;k+=2){vec4 q=texture2D(t,vUv+d*float(i*k)*1.4);float ww=(.24-.05*float(i))*step(abs(q.y-c.y),.08*c.y+.02);s+=q.x*ww;w+=ww;}}gl_FragColor=vec4(s/w,c.y,0.,1.);`),{t:{value:null},d:{value:new T.Vector2()}});
    this.pBr=pass(`uniform sampler2D t;void main(){vec3 c=texture2D(t,vUv).rgb;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c*smoothstep(1.25,2.6,m),vec3(6.)),1.);}`,{t:tC});
    this.pBl=pass(blur(`vec3 s=texture2D(t,vUv).rgb*.227;s+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;s+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.0703;gl_FragColor=vec4(s,1.);`),{t:{value:null},d:{value:new T.Vector2()}});
    // composición: tinta + aerógrafo + niebla
    this.pCmp=pass(`uniform sampler2D tC,tI,tA,tB2;uniform vec2 px;uniform float ink,ao,wob,uTime;uniform vec4 fog;uniform vec3 dof;
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){float bt=floor(uTime*7.);vec2 sp=vUv/px;vec2 wv=(vec2(ns(sp*.021+bt*3.1),ns(sp*.021+19.+bt*1.7))-.5)*2.*wob;vec2 uv=vUv+wv*px;
 vec4 c=texture2D(tI,uv);float ic=c.z>0.?1./c.z:0.;float e=0.;float nearD=c.z>0.?c.z:1e3;
 float a0=0.;float tot=0.;
 for(int i=0;i<8;i++){float a=float(i)*.7854+.39;vec2 dr=vec2(cos(a),sin(a));
  vec4 s=texture2D(tI,uv+dr*ink*px*1.45);float sz=s.z>0.?s.z:1e3;float md=min(nearD,sz);float hr=max(step(.1,fract(c.w))*step(c.w,256.),step(.1,fract(s.w))*step(s.w,256.));float w=clamp(2.9/(md+.55),.52,1.4)*mix(.90,1.32,hr);
  // el trazo es más grueso cuanto más cerca
  if(w<.98){s=texture2D(tI,uv+dr*ink*px*1.45*w);sz=s.z>0.?s.z:1e3;md=min(nearD,sz);}
  float is=s.z>0.?1./s.z:0.;float idd=step(.5,abs(s.w-c.w));vec4 o=texture2D(tI,uv-dr*ink*px*1.45*min(w,1.));float io=o.z>0.?1./o.z:0.;
  float dd=smoothstep(.035,.075,abs(is+io-2.*ic)/max(ic,.002))*step(.001,ic);
  float nd=c.z>0.&&s.z>0.?smoothstep(.36,.62,length(s.xy-c.xy)):0.;
  {float q=fract(c.w);float inn=c.w<256.&&q>.4?(q<.7?0.:smoothstep(2.1,1.1,c.z)):1.;dd*=inn;nd*=inn;}
  float fa=mix(.35,1.,smoothstep(130.,30.,md))*step(md,900.);if(max(c.w,s.w)>1990.5)fa*=mix(.42,.20,smoothstep(1.,4.,md));else if(max(c.w,s.w)>1399.5)fa*=mix(.95,.30,smoothstep(1.2,6.5,md));e+=max(idd,max(dd,nd*.95))*fa;}
 float line=smoothstep(.10,.52,e/8.);
 vec3 col=texture2D(tC,vUv).rgb;
 if(dof.z>0.&&c.z>0.){float b=smoothstep(dof.x,dof.y,c.z)*dof.z;col=mix(col,texture2D(tB2,vUv).rgb,b);line*=1.-b*.9;}else if(dof.z>0.){col=mix(col,texture2D(tB2,vUv).rgb,dof.z);}
 float A=texture2D(tA,vUv).x;A=smoothstep(.02,.60,A);col*=mix(vec3(1.),vec3(.22,.20,.25),A*ao);
 vec3 inkc=vec3(.0045,.0035,.006)+col*.03;col=mix(col,inkc,line);
 if(fog.w>0.){float f=c.z>0.?1.-exp(-max(c.z-14.,0.)*fog.w):0.;col=mix(col,fog.rgb,f);}
 gl_FragColor=vec4(col,1.);}`,{tC,tI,tA:{value:null},tB2:{value:null},px,ink:L.ink,ao:L.ao,wob:L.wob,uTime:U.uTime,fog:L.fog,dof:L.dof});
    this.cap={value:null};this.hasCap={value:0};
    this.pFin=pass(`uniform sampler2D t,b1,b2,b3,cap;uniform vec2 px;uniform float bloom,bar,vig,grain,ex,sat,fade,hasCap,uTime,scan,red,ca,tc;uniform vec3 lift;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 g(vec2 u){return texture2D(t,u).rgb;}float lu(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.6,.1));}
void main(){vec2 p=vUv*2.-1.;float r2=dot(p*vec2(.62,1.),p*vec2(.62,1.));vec2 uv=(p*(1.-bar*(1.-r2*.62)*1.)*1.)*.5+.5;
 vec3 m=g(uv);float lm=lu(m);vec3 a=g(uv+vec2(-1,-1)*px*.5),b=g(uv+vec2(1,-1)*px*.5),c=g(uv+vec2(-1,1)*px*.5),d=g(uv+vec2(1,1)*px*.5);
 float la=lu(a),lb=lu(b),lc=lu(c),ld=lu(d);float mn=min(lm,min(min(la,lb),min(lc,ld))),mx=max(lm,max(max(la,lb),max(lc,ld)));
 vec3 col=m;if(mx-mn>.03){vec2 dir=vec2(-((la+lb)-(lc+ld)),((la+lc)-(lb+ld)));float rd=max((la+lb+lc+ld)*.03,.004);float rm=1./(min(abs(dir.x),abs(dir.y))+rd);dir=clamp(dir*rm,-6.,6.)*px;
  vec3 A=.5*(g(uv+dir*(1./3.-.5))+g(uv+dir*(2./3.-.5)));vec3 B=A*.5+.25*(g(uv+dir*-.5)+g(uv+dir*.5));float lB=lu(B);col=(lB<mn||lB>mx)?A:B;}
 col.r=mix(col.r,g(uv+p*ca).r,.8);col.b=mix(col.b,g(uv-p*ca).b,.8);
 col+=(texture2D(b1,uv).rgb*.5+texture2D(b2,uv).rgb*.6+texture2D(b3,uv).rgb*.7)*bloom;
 col*=ex;{float mx2=max(col.r,max(col.g,col.b));col=mix(col,vec3(mx2),smoothstep(1.2,6.,mx2)*.55);}if(tc>.5){col=col*(1.+col*.12)/(1.+col*.30);col=clamp(pow(max(col,0.),vec3(1./2.2)),0.,1.);}else{col=clamp(col,0.,1.);col=mix(col*12.92,1.055*pow(col,vec3(1./2.4))-.055,step(.0031308,col));}
 float l=dot(col,vec3(.3,.59,.11));col=clamp(mix(vec3(l),col,sat),0.,1.);col=mix(col,col*col*(3.-2.*col),.38*tc);col+=lift*(1.-l);
 col*=1.-vig*smoothstep(.35,1.45,r2);
 col=mix(col,vec3(l*1.25,l*.2,l*.18),red);
 if(scan>0.){col=mix(col,vec3(l*.75,l*1.12,l*1.02),.75*scan);col*=1.-scan*.18*step(.5,fract(vUv.y*240.));col+=scan*(hs(floor(vUv*vec2(200.,360.))+floor(uTime*15.))-.5)*.10;}
 col+=(hs(vUv/px+fract(uTime)*91.)-.5)*grain;col*=1.-fade;
 if(hasCap>.5){vec4 k=texture2D(cap,vUv);col=col*(1.-k.a)+k.rgb;}
 gl_FragColor=vec4(clamp(col,0.,1.),1.);}`,{t:{value:this.cmp.texture},b1:{value:null},b2:{value:null},b3:{value:null},cap:this.cap,hasCap:this.hasCap,px,bloom:L.bloom,bar:L.bar,vig:L.vig,grain:L.grain,ex:L.exp,sat:L.sat,lift:L.lift,fade:L.fade,uTime:U.uTime,scan:L.scan,red:L.red,ca:L.ca,tc:L.tc})}
  run(m,rt){this.r.setRenderTarget(rt);this.r.render(m,FSQ)}
  // pasada de reflejo sobre el plano y=0
  reflect(scene,cam){const r=this.r;this.rt??=new T.WebGLRenderTarget(Math.round(this.w/3),Math.round(this.h/3),{type:T.HalfFloatType});const v=this.vc??=new T.PerspectiveCamera();const p=cam.position,d=new T.Vector3();cam.getWorldDirection(d);const up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);
    v.position.set(p.x,-p.y,p.z);v.up.set(-up.x,up.y,-up.z);v.lookAt(p.x+d.x,-p.y-d.y,p.z+d.z);v.updateMatrixWorld(true);v.projectionMatrix.copy(cam.projectionMatrix);v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    U.uReflM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);U.uReflT.value=null;U.uReflOn.value=0;const a=r.shadowMap.autoUpdate;r.setRenderTarget(this.rt);r.setClearColor(0x0a0c1c,1);r.clear();r.render(scene,v);r.shadowMap.autoUpdate=false;this._sa=a;U.uReflT.value=this.rt.texture;U.uReflOn.value=1}
  render(scene,cam,t){const r=this.r;U.uTime.value=t;r.info.reset();cam.updateMatrixWorld(true);U.uSunV.value.copy(U.uSunW.value).normalize().transformDirection(cam.matrixWorldInverse);if(this.useRefl)this.reflect(scene,cam);else U.uReflOn.value=0;r.setRenderTarget(this.g);r.setClearColor(0,0);r.clear();r.render(scene,cam);r.shadowMap.autoUpdate=true;
    this.run(this.pAO,this.ao[0]);const B=this.pAOb.material.uniforms;B.t.value=this.ao[0].texture;B.d.value.set(3/this.w,0);this.run(this.pAOb,this.ao[1]);B.t.value=this.ao[1].texture;B.d.value.set(0,3/this.h);this.run(this.pAOb,this.ao[0]);
    this.run(this.pBr,this.bl[0]);const b=this.pBl.material.uniforms;let src=this.bl[0];for(let k=0;k<3;k++){const A=this.bl[k*2],C=this.bl[k*2+1];b.t.value=src.texture;b.d.value.set(1/C.width,0);this.run(this.pBl,C);b.t.value=C.texture;b.d.value.set(0,1/A.height);
        if(k===0){this.run(this.pBl,A)}else{this.run(this.pBl,A)}src=A}
    const F=this.pFin.material.uniforms;F.b1.value=this.bl[0].texture;F.b2.value=this.bl[2].texture;F.b3.value=this.bl[4].texture;
    if(this.look.dof.value.z>0){this.dofT??=[0,1].map(()=>new T.WebGLRenderTarget(this.bl[0].width,this.bl[0].height,{type:T.HalfFloatType,depthBuffer:false}));b.t.value=this.g.textures[0];b.d.value.set(1.6/this.dofT[0].width,0);this.run(this.pBl,this.dofT[0]);b.t.value=this.dofT[0].texture;b.d.value.set(0,1.6/this.dofT[0].height);this.run(this.pBl,this.dofT[1]);this.pCmp.material.uniforms.tB2.value=this.dofT[1].texture}
    this.pCmp.material.uniforms.tA.value=this.ao[0].texture;this.run(this.pCmp,this.cmp);
    if(this.over.children.length){r.setRenderTarget(this.cmp);const sm=r.shadowMap.enabled;r.shadowMap.enabled=false;r.render(this.over,cam);r.shadowMap.enabled=sm}
    this.run(this.pFin,null)}
}
