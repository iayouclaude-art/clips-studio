// Personajes: mallas SDF + esqueleto propio + IK + cara dibujada en 2D sobre la cabeza.
import * as T from 'three';import {mesh} from './sdf.js';import {inkMat,hid,canvasTex} from './ink.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),v3=a=>a.isVector3?a:new T.Vector3(a[0],a[1],a[2]);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const segD=(p,a,b)=>{const ab=b.clone().sub(a),L=ab.lengthSq();const h=L<1e-9?0:clamp(p.clone().sub(a).dot(ab)/L);return p.distanceTo(a.clone().addScaledVector(ab,h))};
const basis=(d,n)=>{d=d.clone().normalize();n=n.clone().addScaledVector(d,-n.dot(d));if(n.lengthSq()<1e-8)n.set(d.y,-d.x,.01).addScaledVector(d,-d.dot(n));n.normalize();return new T.Matrix4().makeBasis(d,n,d.clone().cross(n))};
const qFrom=(d0,n0,d1,n1)=>new T.Quaternion().setFromRotationMatrix(basis(d1,n1).multiply(basis(d0,n0).transpose()));
export {V,v3,clamp,mix,qFrom};
// --- dedos: genera huesos y primitivas de una mano (5 dedos) en espacio local de mano: dedos hacia -Y, palma hacia +Z*lado, pulgar hacia +Z
export function handSpec(side,at,s,o={}){ // side +1 = izquierda (x+)
  const H=[],B=[];const g=n=>'h'+(side>0?'L':'R')+n;const th=o.fat||1;
  const fx=[[ .0325,-.088,.037,.032,.025,.0102],[ .0110,-.096,.043,.036,.026,.0107],[-.0108,-.092,.040,.034,.025,.0103],[-.0315,-.080,.031,.026,.021,.0091]];const fing=[];
  // ejes de la mano: a lo ancho = z (delante=índice), grosor = x
  const W=(w,y,t)=>[at[0]+t*s*side,at[1]+y*s,at[2]+w*s];
  H.push({t:'box',c:W(0,-.046,0),b:[.0155*s*th,.046*s,.041*s],r:.0145*s},{t:'ell',c:W(.026,-.034,-.006),r:[.017*s*th,.030*s,.019*s],k:.012*s},{t:'cap',a:W(0,.012,0),b:W(0,-.02,0),ra:.0225*s*th,k:.02*s,s:[.86,1,1.12]});
  fx.forEach(([w,y,l1,l2,l3,r],i)=>{const a=W(w,y,0),b=W(w*1.05,y-l1,0),c=W(w*1.08,y-l1-l2,0),d=W(w*1.10,y-l1-l2-l3,0);const n='f'+(i+1);
    B.push([g(n+'a'),g(''),a,b],[g(n+'b'),g(n+'a'),b,c],[g(n+'c'),g(n+'b'),c,d]);const R=r*s*th;fing.push({n:g(n),a,b,c,d,R});
    H.push({t:'cap',a:W(w*.96,y+.022,0),b,ra:R*1.10,rb:R*1.03,k:.0045*s},{t:'cap',a:b,b:c,ra:R*1.03,rb:R*.95,k:.0012*s},{t:'cap',a:c,b:d,ra:R*.96,rb:R*.80,k:.0012*s})});
  const a=W(.034,-.020,-.004),b=W(.062,-.050,-.010),c=W(.074,-.080,-.012),d=W(.079,-.104,-.012);
  B.push([g('ta'),g(''),a,b],[g('tb'),g('ta'),b,c],[g('tc'),g('tb'),c,d]);
  H.push({t:'cap',a,b,ra:.0165*s*th,rb:.0145*s*th,k:.016*s},{t:'cap',a:b,b:c,ra:.0145*s*th,rb:.0132*s*th,k:.004*s},{t:'cap',a:c,b:d,ra:.0132*s*th,rb:.0108*s*th,k:.003*s});
  fing.push({n:g('t'),a,b,c,d,R:.0120*s*th,th:1});
  return{prims:H,bones:B,fing,side,s}}
// poses de dedos: [curl1,curl2,curl3] por dedo + separación + pulgar [abrir, doblar, oponer]
export const HP={open:{f:[[.02,.05,.05],[.0,.03,.05],[.02,.05,.05],[.05,.08,.05]],s:.13,t:[.35,.0,.1]},relax:{f:[[.28,.42,.3],[.34,.5,.34],[.42,.55,.36],[.5,.6,.4]],s:.03,t:[.1,.25,.35]},
  fist:{f:[[1.45,1.6,1.05],[1.5,1.62,1.05],[1.5,1.62,1.05],[1.5,1.6,1.05]],s:0,t:[-.15,.75,1.1]},grip:{f:[[.95,1.05,.6],[1.0,1.05,.6],[1.02,1.05,.6],[1.05,1.05,.6]],s:.0,t:[.0,.35,1.0]},
  phone:{f:[[.62,.85,.55],[.66,.9,.6],[.7,.92,.6],[.75,.95,.6]],s:.05,t:[.22,.25,.75]},point:{f:[[.05,.06,.05],[1.35,1.5,1],[1.45,1.55,1],[1.5,1.55,1]],s:0,t:[-.1,.6,.95]},
  hold:{f:[[.06,.22,.95],[.06,.26,1.0],[.08,.28,1.05],[.12,.32,1.05]],s:.05,t:[.20,.30,.62]},
  pinch:{f:[[.75,.75,.35],[.95,.95,.5],[1.15,1.1,.6],[1.3,1.2,.7]],s:.02,t:[.0,.35,1.05]},claw:{f:[[.35,.75,.55],[.3,.72,.55],[.32,.75,.55],[.4,.8,.55]],s:.22,t:[.45,.45,.35]},
  flat:{f:[[.04,.05,.03],[.03,.04,.03],[.04,.05,.03],[.06,.07,.04]],s:.02,t:[.15,.05,.2]},palm:{f:[[-.06,.02,.02],[-.08,.02,.02],[-.06,.02,.02],[-.04,.04,.02]],s:.24,t:[.55,-.05,.0]}};
export const mixHP=(a,b,t)=>{a=HP[a]||a;b=HP[b]||b;return{f:a.f.map((r,i)=>r.map((x,j)=>mix(x,b.f[i][j],t))),s:mix(a.s,b.s,t),t:a.t.map((x,i)=>mix(x,b.t[i],t))}};
export class Rig{constructor(bones){this.b={};this.list=[];this.group=new T.Group();
    for(const[n,p,a,b]of bones){const o={n,p,h:v3(a),t:v3(b),bone:new T.Bone(),q:new T.Quaternion(),w:new T.Vector3()};o.bone.name=n;this.b[n]=o;this.list.push(o)}
    for(const o of this.list){const P=o.p&&this.b[o.p];o.off=P?o.h.clone().sub(P.h):o.h.clone();o.bone.position.copy(o.off);(P?P.bone:this.group).add(o.bone)}
    this.group.updateMatrixWorld(true);this.skel=new T.Skeleton(this.list.map(o=>o.bone));this.meshes=[]}
  part(p){const M=mesh(p.prims,p.h||.012,p.bbox),g=new T.BufferGeometry(),n=M.n,S=p.soft||.03;const si=new Uint16Array(n*4),sw=new Float32Array(n*4),col=new Float32Array(n*3),c=new T.Color();
    const B=p.bones.map(k=>({i:this.list.indexOf(this.b[k]),o:this.b[k]}));B.forEach((x,i)=>{if(x.i<0)throw Error('hueso '+p.bones[i])});const P=V();
    for(let i=0;i<n;i++){P.set(M.pos[3*i],M.pos[3*i+1],M.pos[3*i+2]);const D=B.map(x=>[segD(P,x.o.h,x.o.t),x.i]).sort((a,b)=>a[0]-b[0]).slice(0,4);let s=0;const w=D.map(([d])=>{const q=Math.exp(-(d-D[0][0])/S);s+=q;return q});D.forEach((d,k)=>{si[4*i+k]=d[1];sw[4*i+k]=w[k]/s});
      c.set(typeof p.col==='function'?p.col(P.x,P.y,P.z,[M.nor[3*i],M.nor[3*i+1],M.nor[3*i+2]]):p.col);col.set([c.r,c.g,c.b],3*i)}
    g.setAttribute('position',new T.BufferAttribute(M.pos,3));g.setAttribute('normal',new T.BufferAttribute(M.nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));g.setIndex(new T.BufferAttribute(M.ind,1));
    const m=new T.SkinnedMesh(g,inkMat({id:p.id??hid(),rim:p.rim??1,gloss:p.gloss||0,paint:p.paint??.22,psc:p.psc??2.6,decal:p.decal,glow:p.glow||0,cel:p.cel??.10,edge:p.edge??.42,flt:p.flt||0}));m.bind(this.skel,new T.Matrix4());m.frustumCulled=false;m.castShadow=p.shadow!==false;m.receiveShadow=true;m.name=p.name||'';this.group.add(m);this.meshes.push(m);return m}
  // geometría rígida pegada a huesos: list=[{g,x,bone,col,id}]
  rigid(list,o={}){const P=[],N=[],C=[],D=[],I=[],SI=[],SW=[],c=new T.Color(),v=V();for(const q of list){const b=P.length/3,p=q.g.attributes.position,n=q.g.attributes.normal,bi=this.list.indexOf(this.b[q.bone]);c.set(q.col);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i);N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b);D.push(q.id);SI.push(bi,0,0,0);SW.push(1,0,0,0)}const ix=q.g.index;if(ix)for(let i=0;i<ix.count;i++)I.push(b+ix.getX(i));else for(let i=0;i<p.count;i++)I.push(b+i)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aId',new T.Float32BufferAttribute(D,1));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));g.setIndex(I);const m=new T.SkinnedMesh(g,inkMat({paint:.05,gloss:o.gloss||0,cel:.1,edge:o.edge??.25,decal:o.decal,flt:o.flt||0}));m.bind(this.skel,new T.Matrix4());m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.name=o.name||'rigid';this.group.add(m);this.meshes.push(m);return m}
  // uñas (id propio: llevan contorno) y pliegues de los nudillos (mismo id que la mano: sólo línea)
  handDetail(h,id,skin,o={}){const L=[],S=h.side,s=h.s,nid=hid();const dk=new T.Color(skin).lerp(new T.Color('#2a0c10'),o.dk??.60),nl=new T.Color(skin).lerp(new T.Color(o.nail||'#fff0e2'),.38);
    const arc=(p,R,a,back,w)=>{const g=new T.TorusGeometry(R,w,5,9,a);g.rotateZ(-a/2);g.rotateX(Math.PI/2);if((S>0)!==back)g.rotateY(Math.PI);g.translate(p[0],p[1],p[2]);return g};
    for(const f of h.fing){if(!o.glove){const g=new T.SphereGeometry(1,12,8);g.scale(.0026*s,.0078*s*(f.th?1.12:1),f.R*.66);g.translate(f.d[0]+S*(f.R*.84-.0013*s),f.d[1]+.0015*s,f.d[2]);L.push({g,bone:f.n+'c',col:nl,id:nid})}
      for(const[p,b,k]of[[f.b,'b',1.035],[f.c,'c',.965]]){for(const dy of f.th&&b==='b'?[0]:[-.0018,.0018])L.push({g:arc([p[0],p[1]+dy*s,p[2]],f.R*k,1.7,true,.00062*s),bone:f.n+(dy>0&&b==='b'?'a':b),col:dk,id});L.push({g:arc(p,f.R*k,1.9,false,.0006*s),bone:f.n+b,col:dk,id})}}
    return this.rigid(L,{name:'det'+(S>0?'L':'R'),gloss:.04,flt:.55})}
  // fija la orientación (en espacio del personaje) de un hueso
  setQ(n,q){this.b[n].q.copy(q)}
  solve(){for(const o of this.list){const P=o.p&&this.b[o.p];if(P){o.w.copy(o.off).applyQuaternion(P.q).add(P.w);o.bone.quaternion.copy(P.q).invert().multiply(o.q);}else{o.w.copy(o.bone.position);o.bone.quaternion.copy(o.q)}}}
  at(n){const o=this.b[n],P=o.p&&this.b[o.p];if(P)o.w.copy(o.off).applyQuaternion(P.q).add(P.w);else o.w.copy(o.bone.position);return o.w}
  tip(n){const o=this.b[n];return o.t.clone().sub(o.h).applyQuaternion(o.q).add(this.at(n))}
  // IK de dos huesos: A->B->C hacia objetivo; polo = dirección del codo/rodilla
  ik(A,B,C,target,pole,n0){const a=this.b[A],b=this.b[B],c=this.b[C];const S=this.at(A).clone(),L1=b.h.distanceTo(a.h),L2=c.h.distanceTo(b.h);let d=target.clone().sub(S);let D=clamp(d.length(),Math.abs(L1-L2)+.01,L1+L2-.002);d.normalize();
    const ca=clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1),sa=Math.sqrt(1-ca*ca);const pl=pole.clone().addScaledVector(d,-pole.dot(d));if(pl.lengthSq()<1e-6)pl.set(0,0,-1);pl.normalize();
    const E=S.clone().addScaledVector(d,ca*L1).addScaledVector(pl,sa*L1),W=S.clone().addScaledVector(d,D);const nn=d.clone().cross(pl);
    a.q.copy(qFrom(b.h.clone().sub(a.h),n0,E.clone().sub(S),nn));b.q.copy(qFrom(c.h.clone().sub(b.h),n0,W.clone().sub(E),nn));this.at(B);this.at(C);return{E,W}}
  // mano: dirección de dedos f y normal de palma n (hacia donde mira la palma)
  hand(side,f,n,pose,k=1){const s=side>0?'L':'R',H=this.b['h'+s];H.q.copy(qFrom(V(0,-1,0),V(-side,0,0),f,n));const P=HP[pose]||pose;const ax=V(0,0,side).applyQuaternion(H.q),sp=V(side,0,0).applyQuaternion(H.q);
    // flexión alrededor de z local (dedos -Y hacia la palma -x*side)
    P.f.forEach((r,i)=>{let q=H.q.clone();q.premultiply(new T.Quaternion().setFromAxisAngle(sp,(1.5-i)*P.s*-side));let a=0;['a','b','c'].forEach((x,j)=>{a+=r[j];const o=this.b['h'+s+'f'+(i+1)+x];o.q.copy(q).premultiply(new T.Quaternion().setFromAxisAngle(ax,-a))})});
    const up=V(0,-1,0).applyQuaternion(H.q);let qt=H.q.clone();qt.premultiply(new T.Quaternion().setFromAxisAngle(sp,-side*P.t[0]));qt.premultiply(new T.Quaternion().setFromAxisAngle(up,side*P.t[2]));this.b['h'+s+'ta'].q.copy(qt);const ax2=V(0,0,side).applyQuaternion(qt);let a=0;['tb','tc'].forEach((x,j)=>{a+=P.t[1]*(j?.8:1);this.b['h'+s+x].q.copy(qt).premultiply(new T.Quaternion().setFromAxisAngle(ax2,-a))})}}
// ---------------- CARA ----------------
export const FACE0={bl:0,br:0,bal:0,bar:0,bc:0,ol:1,or:1,ll:0,lr:0,px:0,py:0,ps:1,ang:0,mo:0,mw:1,ms:0,mr:0,mt:1,tears:0,sweat:0,bags:.3,blush:0,mx:0,wr:0,teeth:0};
export const EX={neutral:{},scared:{bl:.35,br:.35,bal:-.34,bar:-.34,ol:1.14,or:1.14,ps:.74,ms:-.35,bags:.6,wr:.5},terror:{bl:.6,br:.6,bal:-.42,bar:-.42,ol:1.3,or:1.3,ps:.55,ms:-.5,bags:.8,sweat:1,wr:.9},cry:{bl:.3,br:.3,bal:-.55,bar:-.55,ol:.82,or:.82,ll:.22,lr:.22,ps:.95,ms:-.7,tears:1,blush:.7,bags:.7,wr:.6},
  cold:{bl:-.18,br:-.18,bal:.12,bar:.12,ol:.66,or:.66,ps:.86,ms:-.12,bags:.75},suspicious:{bl:-.2,br:.25,bal:.25,bar:-.05,ol:.62,or:.86,ps:.9,ms:-.25,mx:.15},angry:{bl:-.38,br:-.38,bal:.5,bar:.5,ol:.86,or:.86,ang:.55,ps:.72,ms:-.5,wr:1,teeth:.6},furious:{bl:-.42,br:-.42,bal:.62,bar:.62,ol:1.05,or:1.05,ang:.7,ps:.5,ms:-.6,wr:1,teeth:1,sweat:.4},
  friendly:{bl:.18,br:.18,bal:-.08,bar:-.08,ol:.82,or:.82,ll:.2,lr:.2,ms:.75,mw:1.1},creepy:{bl:.1,br:.1,bal:.28,bar:.28,ol:.9,or:.9,ll:.12,lr:.12,ang:.2,ps:.6,ms:1,mw:1.25,wr:.4},sad:{bl:.2,br:.2,bal:-.5,bar:-.5,ol:.74,or:.74,ps:1,ms:-.55,bags:.6},relief:{bl:.4,br:.4,bal:-.4,bar:-.4,ol:.55,or:.55,ll:.35,lr:.35,ms:.7,tears:.7,blush:.6},proud:{bl:.1,br:.35,bal:.05,bar:-.1,ol:.9,or:.9,ll:.15,lr:.15,ms:.85,blush:.4},indignant:{bl:-.15,br:-.15,bal:.45,bar:.45,ol:1.05,or:1.05,ang:.3,ps:1.05,ms:-.4,blush:.6},happy:{bl:.32,br:.32,bal:-.12,bar:-.12,ol:.95,or:.95,ll:.30,lr:.30,ps:1.05,ms:1,mw:1.28,mo:.36,teeth:.9,blush:.5},shock:{bl:.75,br:.75,bal:-.15,bar:-.15,ol:1.35,or:1.35,ps:.5,mo:.35,mr:.5,ms:-.1}};
export const mixF=(a,b,t)=>{const o={};for(const k in FACE0)o[k]=mix(a[k]??FACE0[k],b[k]??FACE0[k],t);return o};
export const face=(e,x={})=>({...FACE0,...(EX[e]||{}),...x});
const INK='#120c12';
export function drawFace(g,S,f,D){ // lienzo S×S que cubre 2.6 rad de ancho; unidades: fracción de S
  g.clearRect(0,0,S,S);g.save();g.scale(S/100,S/100);g.lineCap=g.lineJoin='round';const ex=D.ex??13.0,ey=D.ey??44,ew=D.ew??7.4,eh=D.eh??7.2,lw=D.lw??.92;
  // colorete / ojeras
  const soft=(x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c.replace('A',a));q.addColorStop(1,c.replace('A',0));g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
  if(D.cheek!==false){soft(50-ex-5,ey+15,10,'rgba(214,72,66,A)',.16+.3*f.blush);soft(50+ex+5,ey+15,10,'rgba(214,72,66,A)',.16+.3*f.blush)}
  if(D.stubble)soft(50,74,26,'rgba(60,40,60,A)',D.stubble);
  for(const s of[-1,1]){soft(50+s*ex,ey+7.5,11,D.bag||'rgba(96,48,92,A)',.13+.34*f.bags)}
  if(D.freck){g.fillStyle=D.freck;for(const[a,b]of[[9,11],[13,13.5],[17,11.5],[11,15],[15.5,16]])for(const s of[-1,1]){g.beginPath();g.ellipse(50+s*(a+(b%2)*.6),ey+b,.62,.52,0,0,7);g.fill()}}
  for(const s of[-1,1]){const L=s>0,o=clamp(L?f.ol:f.or,0,1.45),lo=L?f.ll:f.lr,b=L?f.bl:f.br,ba=L?f.bal:f.bar;const cx=50+s*ex,cy=ey;const W=ew*(1+.04*(o-1)),Ht=eh*Math.max(o,.0),Hb=eh*(1-.55*lo)*(o<.12?.0:Math.min(1,.55+.45*o));
    // forma del ojo: párpado superior con inclinación según enfado/tristeza
    const up=k=>{const a=f.ang*3.6*(-s*k)*.55;return cy-Ht*Math.sqrt(Math.max(0,1-k*k))*(1-.10*Math.abs(k))+a*(1-k*k*.2)},dn=k=>cy+Hb*Math.sqrt(Math.max(0,1-k*k));
    const path=()=>{g.beginPath();for(let i=0;i<=20;i++){const k=-1+i/10;const x=cx+k*W,y=Math.min(up(k),dn(k));i?g.lineTo(x,y):g.moveTo(x,y)}for(let i=20;i>=0;i--){const k=-1+i/10;g.lineTo(cx+k*W,dn(k))}g.closePath()};
    {const h2=2.3+1.4*(1-Math.min(o,1));g.beginPath();for(let i=0;i<=20;i++){const k=-1+i/10,x=cx+k*W*1.08,y=Math.min(up(k),dn(k));i?g.lineTo(x,y):g.moveTo(x,y)}for(let i=20;i>=0;i--){const k=-1+i/10;g.lineTo(cx+k*W*1.10,Math.min(up(k),dn(k))-h2*Math.sqrt(Math.max(0,1-k*k*.98)))}g.closePath();g.fillStyle=D.lidc||'rgba(150,80,60,.38)';g.fill();g.strokeStyle=INK;g.globalAlpha=.8;g.lineWidth=lw*.62;g.beginPath();for(let i=1;i<=19;i++){const k=-1+i/10,x=cx+k*W*1.10,y=Math.min(up(k),dn(k))-h2*Math.sqrt(Math.max(0,1-k*k*.98));i>1?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.globalAlpha=1}
    if(o>.10){path();g.fillStyle='#f7f3ea';g.fill();g.save();path();g.clip();
      soft(cx,cy-Ht,W*1.35,'rgba(60,50,80,A)',.40);
      const px=cx+f.px*W*.55,py=cy+f.py*eh*.5+(1-o)*1.2,pr=2.05*(.35+.65*f.ps)*(D.pr||1),ir=(D.ir??3.75)*(.88+.12*f.ps);
      {const q=g.createRadialGradient(px,py+ir*.3,ir*.2,px,py,ir);q.addColorStop(0,D.iris2||'#b9a27a');q.addColorStop(1,D.iris||'#6d5a40');g.fillStyle=q;g.beginPath();g.ellipse(px,py,ir,ir*1.05,0,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=.62;g.stroke()}
      g.fillStyle='#120a16';g.beginPath();g.ellipse(px,py,pr,pr*1.12,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(px+ir*.34,py-ir*.40,ir*.25,ir*.28,0,0,7);g.fill();
      if(f.tears>.05){g.fillStyle=`rgba(150,215,255,${.55*f.tears})`;g.beginPath();g.ellipse(cx,dn(0),W,2.1*f.tears+.6,0,0,7);g.fill()}g.restore()}
    // línea superior gruesa y afilada + pestaña
    g.strokeStyle=INK;g.fillStyle=INK;g.beginPath();for(let i=0;i<=20;i++){const k=-1+i/10,x=cx+k*W*1.03,y=o>.1?Math.min(up(k),dn(k)):cy+Math.sqrt(Math.max(0,1-k*k))*2.2;i?g.lineTo(x,y):g.moveTo(x,y)}for(let i=20;i>=0;i--){const k=-1+i/10,x=cx+k*W*1.03,y=(o>.1?Math.min(up(k),dn(k)):cy+Math.sqrt(Math.max(0,1-k*k))*2.2);g.lineTo(x,y-(1.0+1.3*Math.pow(Math.max(0,.5+.5*k*s),.7))*lw*(D.lid||1))}g.closePath();g.fill();
    if(D.lash){g.lineWidth=lw*1.0;g.beginPath();const k=.86,x=cx+s*k*W,y=o>.1?up(s*k):cy;g.moveTo(x,y);g.quadraticCurveTo(x+s*2.4,y-.6,x+s*3.6,y-2.9);g.stroke()}
    if(o>.1){g.lineWidth=lw*.62;g.beginPath();for(let i=2;i<=18;i++){const k=-1+i/10;i>2?g.lineTo(cx+k*W,dn(k)):g.moveTo(cx+k*W,dn(k))}g.stroke()}
    // ojera
    g.lineWidth=lw*.55;g.globalAlpha=.5;if(f.bags>.45){g.beginPath();g.arc(cx,cy+Hb-3,W*.86,Math.PI*.24,Math.PI*.76);g.stroke()}g.globalAlpha=1;
    // ceja
    const by=cy-eh-5.2-b*5.6+Math.min(0,(1-o))*3,bw=ew*(D.bw??1.16),bt=(D.bt??1.25);g.save();g.translate(cx+s*.6,by);g.rotate(-s*ba*.62);g.fillStyle=D.brow||'#2b1a20';g.beginPath();const cv=-1.7+f.bc*2;
    g.moveTo(-s*bw,bt*.9);g.quadraticCurveTo(-s*bw*.1,cv-bt*1.15,s*bw,-.1);g.quadraticCurveTo(s*bw*.2,cv+bt*.95,-s*bw*.94,bt*1.9);g.closePath();g.fill();g.strokeStyle=INK;g.lineWidth=lw*.55;g.stroke();g.restore();
    if(f.tears>.35){g.strokeStyle='rgba(165,225,255,.95)';g.lineWidth=2.0;g.beginPath();g.moveTo(cx+s*2.2,cy+Hb+1);g.quadraticCurveTo(cx+s*5.6,cy+17,cx+s*4,cy+17+17*f.tears);g.stroke();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.7;g.stroke()}}
  if(f.wr>.2){g.strokeStyle=INK;g.globalAlpha=.6*f.wr;g.lineWidth=lw*.62;const y=ey-eh-3;if(f.bal>.1){g.beginPath();g.moveTo(47.6,y+4);g.lineTo(47.9,y-1.2);g.moveTo(52.4,y+4);g.lineTo(52.1,y-1.2);g.stroke()}else{for(const d of[0,3.4]){g.beginPath();g.moveTo(40,y-9-d);g.quadraticCurveTo(50,y-11.4-d,60,y-9-d);g.stroke()}}g.globalAlpha=1}
  // boca
  if(!D.nomouth){const mx=50+f.mx*4,my=D.my??76,mw=(D.mw??10.5)*f.mw*(1-.42*f.mr),op=(D.mh??11)*f.mo*(1+.12*f.mr),sm=f.ms*3.3;const yU=k=>my-sm*(k*k)*1.0-op*.30*(1-k*k)+sm*.35,yL=k=>my-sm*(k*k)+op*.86*Math.sqrt(Math.max(0,1-k*k*.98))*(1-.12*k*k)+sm*.35;
    const tb=clamp(f.teeth*.9);const line=[];for(let i=0;i<=24;i++)line.push(-1+i/12);
    if(op>.9||tb>.25){const ex2=tb>.25&&op<3?3.0*tb:0;g.beginPath();line.forEach((k,i)=>{const x=mx+k*mw,y=yU(k)-ex2*.5*(1-k*k);i?g.lineTo(x,y):g.moveTo(x,y)});[...line].reverse().forEach(k=>g.lineTo(mx+k*mw,yL(k)+ex2*.7*(1-k*k)));g.closePath();g.fillStyle='#3a0f1c';g.fill();g.save();g.clip();
      g.fillStyle='#c8434f';g.beginPath();g.ellipse(mx,yL(0)+1.2,mw*.62,Math.max(1.2,op*.36),0,0,7);g.fill();g.fillStyle='#fdf8ec';const th=tb>.25&&op<3?3:Math.min(3.1,op*.34);g.beginPath();line.forEach((k,i)=>{const x=mx+k*mw,y=yU(k)-3;i?g.lineTo(x,y):g.moveTo(x,y)});[...line].reverse().forEach(k=>g.lineTo(mx+k*mw,yU(k)+th*(1-.35*k*k)));g.closePath();g.fill();
      if(f.teeth>.4){g.beginPath();line.forEach((k,i)=>{const x=mx+k*mw,y=yL(k)+4;i?g.lineTo(x,y):g.moveTo(x,y)});[...line].reverse().forEach(k=>g.lineTo(mx+k*mw,yL(k)-2.3*(1-.4*k*k)+ex2*.6));g.closePath();g.fill()}
      if(D.gap){g.fillStyle='#3a0f1c';g.fillRect(mx+1.2,yU(0)-1,2.0,th+1.2)}
      g.strokeStyle='rgba(60,30,50,.5)';g.lineWidth=.45;for(let k=-.66;k<=.67;k+=.33){g.beginPath();g.moveTo(mx+k*mw,yU(k)-2);g.lineTo(mx+k*mw,yU(k)+th);g.stroke()}g.restore();
      g.strokeStyle=INK;g.lineWidth=lw*1.05;g.beginPath();line.forEach((k,i)=>{const x=mx+k*mw,y=yU(k)-ex2*.5*(1-k*k);i?g.lineTo(x,y):g.moveTo(x,y)});[...line].reverse().forEach(k=>g.lineTo(mx+k*mw,yL(k)+ex2*.7*(1-k*k)));g.closePath();g.stroke()}
    else{g.strokeStyle=INK;g.lineWidth=lw*1.25;g.beginPath();line.forEach((k,i)=>{const x=mx+k*mw,y=my-sm*(k*k)+sm*.35;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
    if(D.lip&&op<7){g.fillStyle=D.lip;g.globalAlpha=.55;g.beginPath();g.ellipse(mx,yL(0)+1.7+(op<.9?1.2:0),mw*.46,1.35,0,0,7);g.fill();g.globalAlpha=1}
    if(Math.abs(f.ms)>.4){g.lineWidth=lw*.7;for(const s of[-1,1]){g.beginPath();const x=mx+s*(mw+1.0),y=my-sm+sm*.35;g.arc(x+s*-.3,y,1.7,s>0?-.9:Math.PI-.7,s>0?.9:Math.PI+.9);g.stroke()}}}
  if(f.sweat>.3){for(const[x,y,r]of[[27,24,1.5],[73.5,29,1.3],[69,20,1.0]]){g.fillStyle='rgba(190,235,255,.95)';g.strokeStyle=INK;g.lineWidth=.5;g.beginPath();g.moveTo(x,y-r*2.2);g.quadraticCurveTo(x+r*1.6,y+r*.5,x,y+r);g.quadraticCurveTo(x-r*1.6,y+r*.5,x,y-r*2.2);g.fill();g.stroke()}}
  D.extra&&D.extra(g,f);g.restore()}
export {canvasTex};
