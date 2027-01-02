// Modelado orgánico: primitivas SDF + mallado por "surface nets".
const sm=(a,b,k)=>{if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smx=(a,b,k)=>-sm(-a,-b,k);
function rotInv(p,q){ // q: matriz 3x3 fila-mayor (rota de mundo a local)
  return [q[0]*p[0]+q[1]*p[1]+q[2]*p[2],q[3]*p[0]+q[4]*p[1]+q[5]*p[2],q[6]*p[0]+q[7]*p[1]+q[8]*p[2]]}
export function eul(x=0,y=0,z=0){const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
  // R = Rz*Ry*Rx ; devolvemos la traspuesta (inversa)
  const R=[c*e, b*d*e-a*f, a*d*e+b*f, c*f, b*d*f+a*e, a*d*f-b*e, -d, b*c, a*c];
  return [R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]]}
function prim(o){ // compila a función (x,y,z)->d
  const c=o.c||[0,0,0],q=o.q?eul(...o.q):null;
  if(o.t==='ell'){const [rx,ry,rz]=o.r;return(x,y,z)=>{let p=[x-c[0],y-c[1],z-c[2]];if(q)p=rotInv(p,q);
    const k0=Math.hypot(p[0]/rx,p[1]/ry,p[2]/rz),k1=Math.hypot(p[0]/(rx*rx),p[1]/(ry*ry),p[2]/(rz*rz));return k1<1e-9?-Math.min(rx,ry,rz):k0*(k0-1)/k1}}
  if(o.t==='cap'){const a=o.a,b=o.b,ra=o.ra,rb=o.rb??o.ra,s=o.s||[1,1,1],ms=Math.min(...s);
    const bx=(b[0]-a[0])/s[0],by=(b[1]-a[1])/s[1],bz=(b[2]-a[2])/s[2],L=bx*bx+by*by+bz*bz;
    return(x,y,z)=>{const px=(x-a[0])/s[0],py=(y-a[1])/s[1],pz=(z-a[2])/s[2];const h=Math.min(1,Math.max(0,(px*bx+py*by+pz*bz)/L));
      return(Math.hypot(px-bx*h,py-by*h,pz-bz*h)-(ra+(rb-ra)*h))*ms}}
  if(o.t==='box'){const [hx,hy,hz]=o.b,r=o.r??.01;return(x,y,z)=>{let p=[x-c[0],y-c[1],z-c[2]];if(q)p=rotInv(p,q);
    const a=Math.abs(p[0])-hx+r,b=Math.abs(p[1])-hy+r,d=Math.abs(p[2])-hz+r;return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-r}}
  if(o.t==='cyl'){const h=o.h/2,R=o.r,rr=o.rr??.008;return(x,y,z)=>{let p=[x-c[0],y-c[1],z-c[2]];if(q)p=rotInv(p,q);
    const a=Math.hypot(p[0],p[2]/(o.sz||1))-R+rr,b=Math.abs(p[1])-h+rr;return Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))-rr}}
  if(o.t==='tor'){const R=o.R,r=o.r,sz=o.sz||1;return(x,y,z)=>{let p=[x-c[0],y-c[1],z-c[2]];if(q)p=rotInv(p,q);return Math.hypot(Math.hypot(p[0],p[2]/sz)-R,p[1])-r}}
  throw Error('prim '+o.t)}
export function compile(prims){const f=prims.map(p=>[prim(p),p.op||'u',p.k??.03]);
  return(x,y,z)=>{let d=1e3;for(const[g,op,k]of f){const e=g(x,y,z);d=op==='u'?(d>900?e:sm(d,e,k)):op==='s'?smx(d,-e,k):smx(d,e,k)}return d}}
// caché en disco de mallas ya calculadas (.cache/sdf.bin): sólo acelera la carga
const MEM=new Map(),keyOf=(p,h,b)=>{const s=JSON.stringify([p,h,b||0]);let a=2166136261,c=5381;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);c=(c*33+s.charCodeAt(i))|0}return(a>>>0).toString(36)+(c>>>0).toString(36)+'_'+s.length};
export async function loadCache(){try{const r=await fetch('./.cache/sdf.bin');if(!r.ok)return 0;const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n)));let o=8+n;o=(o+7)&~7;for(const[k,v,i]of J){MEM.set(k,{pos:new Float32Array(b.slice(o,o+v*12)),nor:new Float32Array(b.slice(o+v*12,o+v*24)),ind:new Uint32Array(b.slice(o+v*24,o+v*24+i*4)),n:v});o+=v*24+i*4}return J.length}catch(e){return 0}}
export function dumpCache(){const J=[...MEM].map(([k,m])=>[k,m.n,m.ind.length]),h=new TextEncoder().encode(JSON.stringify(J));let o=(8+h.length+7)&~7;const N=o+J.reduce((s,[,v,i])=>s+v*24+i*4,0),B=new Uint8Array(N);new DataView(B.buffer).setUint32(0,h.length,true);B.set(h,8);for(const[,m]of MEM)for(const a of[m.pos,m.nor,m.ind]){B.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),o);o+=a.byteLength}return B}
export function mesh(prims,h,bbox){const k=keyOf(prims,h,bbox),c=MEM.get(k);if(c)return{pos:c.pos.slice(),nor:c.nor.slice(),ind:c.ind.slice(),n:c.n};const r=mesh0(prims,h,bbox);MEM.set(k,r);return r}
function mesh0(prims,h,bbox){
  const f=compile(prims);let lo,hi;
  if(bbox){[lo,hi]=bbox}else{lo=[1e9,1e9,1e9];hi=[-1e9,-1e9,-1e9];const ex=(c,r)=>{for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],c[i]-r[i]);hi[i]=Math.max(hi[i],c[i]+r[i])}};
    for(const p of prims){if(p.op&&p.op!=='u')continue;if(p.t==='ell'){const m=p.q?[Math.max(...p.r),Math.max(...p.r),Math.max(...p.r)]:p.r;ex(p.c,m)}
      else if(p.t==='cap'){const s=p.s||[1,1,1],M=Math.max(p.ra,p.rb??p.ra);ex(p.a,s.map(v=>v*M));ex(p.b,s.map(v=>v*M))}
      else if(p.t==='box'){const m=p.q?Array(3).fill(Math.hypot(...p.b)):p.b;ex(p.c,m)}
      else if(p.t==='cyl'){const m=p.q?Array(3).fill(Math.hypot(p.r*(p.sz||1),p.h/2)):[p.r,p.h/2,p.r*(p.sz||1)];ex(p.c,m)}
      else if(p.t==='tor'){const m=p.R+p.r;ex(p.c,p.q?[m,m,m].map(v=>v*Math.max(1,p.sz||1)):[m,p.r,m*(p.sz||1)])}}
    const M=h*2.5+.012;lo=lo.map(v=>v-M);hi=hi.map(v=>v+M)}
  const nx=Math.ceil((hi[0]-lo[0])/h)+1,ny=Math.ceil((hi[1]-lo[1])/h)+1,nz=Math.ceil((hi[2]-lo[2])/h)+1;
  const V=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[I(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
  const idx=new Int32Array(nx*ny*nz).fill(-1),pos=[],ind=[];
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];const co=[...Array(8)].map((_,n)=>[n&1,n>>1&1,n>>2&1]);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const v=[];for(let n=0;n<8;n++){v[n]=V[I(i+co[n][0],j+co[n][1],k+co[n][2])];if(v[n]<0)m|=1<<n}
    if(!m||m===255)continue;let x=0,y=0,z=0,c=0;for(const[a,b]of E)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);x+=co[a][0]+(co[b][0]-co[a][0])*t;y+=co[a][1]+(co[b][1]-co[a][1])*t;z+=co[a][2]+(co[b][2]-co[a][2])*t;c++}
    idx[I(i,j,k)]=pos.length/3;pos.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h)}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=V[I(i,j,k)]<0;
    const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?ind.push(a,b,c,a,c,d):ind.push(a,c,b,a,d,c)};
    if(s!==V[I(i+1,j,k)]<0)q(idx[I(i,j-1,k-1)],idx[I(i,j,k-1)],idx[I(i,j,k)],idx[I(i,j-1,k)],s);
    if(s!==V[I(i,j+1,k)]<0)q(idx[I(i-1,j,k-1)],idx[I(i-1,j,k)],idx[I(i,j,k)],idx[I(i,j,k-1)],s);
    if(s!==V[I(i,j,k+1)]<0)q(idx[I(i-1,j-1,k)],idx[I(i,j-1,k)],idx[I(i,j,k)],idx[I(i-1,j,k)],s)}
  const n=pos.length/3,P=new Float32Array(pos),N=new Float32Array(n*3),e=h*.35;
  for(let i=0;i<n;i++){let x=P[3*i],y=P[3*i+1],z=P[3*i+2],gx,gy,gz;for(let it=0;it<3;it++){gx=f(x+e,y,z)-f(x-e,y,z);gy=f(x,y+e,z)-f(x,y-e,z);gz=f(x,y,z+e)-f(x,y,z-e);const L=Math.hypot(gx,gy,gz)||1;gx/=L;gy/=L;gz/=L;
      if(it<2){const d=Math.max(-h*.6,Math.min(h*.6,f(x,y,z)));x-=gx*d;y-=gy*d;z-=gz*d}}
    P.set([x,y,z],3*i);N.set([gx,gy,gz],3*i)}
  return{pos:P,nor:N,ind:new Uint32Array(ind),n}}
