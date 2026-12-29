# Pinta film/data/sky_day.jpg: degradado azul, jirones horizontales y cúmulos con sombra lavanda. 4096x1280 = 180 x 58,4 grados.
import sys,numpy as np;from PIL import Image
W,H=4096,1280;PX=W/180.;rng=np.random.default_rng(11)
def hexc(h):return np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def noise(w,h,cell,seed,octv=4,asp=1.):
    r=np.random.default_rng(seed);out=np.zeros((h,w));amp=1.;tot=0
    for o in range(octv):
        cy=max(2.,cell/2**o);cx=cy*asp;g=r.random((int(h/cy)+3,int(w/cx)+3));y=np.arange(h)/cy;x=np.arange(w)/cx;yi=y.astype(int);xi=x.astype(int);fy=(y-yi)[:,None];fx=(x-xi)[None];fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
        a=g[np.ix_(yi,xi)];b=g[np.ix_(yi,xi+1)];c=g[np.ix_(yi+1,xi)];d=g[np.ix_(yi+1,xi+1)];out+=amp*((a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy);tot+=amp;amp*=.5
    return out/tot
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def blur(a,s):
    r=int(s*3)+1;k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();p=np.pad(a,((r,r),(0,0)),'edge');a=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,p);p=np.pad(a,((0,0),(r,r)),'edge');return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),1,p)
# degradado por elevación (fila 0 = cenit de la textura)
el=(1-np.arange(H)/H)*58.4;ST=[(0,'#a9d3ef'),(5,'#9bcdf0'),(11,'#87c1ee'),(18,'#76b5e8'),(27,'#6aabe1'),(38,'#5f9fd8'),(48,'#5593ce'),(58.4,'#4b87c4')]
g=np.stack([np.interp(el,[s[0] for s in ST],[hexc(s[1])[k] for s in ST]) for k in range(3)],1);im=np.repeat(g[:,None,:],W,1);n=noise(W,H,420,3,3,2.2);im+=((n-.5)*9)[...,None]
# jirones: pinceladas largas, casi horizontales
wis=np.zeros((H,W));yy,xx=np.mgrid[0:H,0:W].astype(np.float32);warp=(noise(W,H,150,8,3,2.5)-.5)*34
for i in range(46):
    e=rng.uniform(9,50);cx=rng.uniform(0,W);cy=(1-e/58.4)*H;L=rng.uniform(5,17)*PX;T=rng.uniform(.28,.95)*PX;s=rng.uniform(-.05,.05);x0,x1=max(0,int(cx-L)),min(W,int(cx+L));y0,y1=max(0,int(cy-T*5-30)),min(H,int(cy+T*5+30))
    if x1-x0<9 or y1-y0<9:continue
    X=(xx[y0:y1,x0:x1]-cx)/L;Y=(yy[y0:y1,x0:x1]-cy-X*L*s+warp[y0:y1,x0:x1]*.35)/T;tp=np.clip(1-X*X,0,1);a=tp*np.exp(-np.abs(Y/np.maximum(.25,tp**.6))**2.6)*rng.uniform(.22,.55);wis[y0:y1,x0:x1]=np.maximum(wis[y0:y1,x0:x1],a)
br=noise(W,H,26,21,3,14.);wis*=ss(.18,.62,br+wis*.35);im+=(hexc('#b4d9f3')-im)*blur(wis,2.0)[...,None]
LAV,MID,LIT,WARM=hexc('#a7b2ca'),hexc('#c9d0dd'),hexc('#eff0ef'),hexc('#f3ece6')
def cloud(cxd,based,wd,hd,seed,peak=0.,shade=1.):
    r=np.random.default_rng(seed);w=wd*PX;h=hd*PX;m=int(.14*w)+30;cw,ch=int(w+2*m),int(h+2*m);Y,X=np.mgrid[0:ch,0:cw].astype(np.float32);X-=cw/2;Y=(ch-m)-Y # Y hacia arriba desde la base
    k=max(10,w*.085);X2=X+(noise(cw,ch,k,seed+1,3)-.5)*w*.055+(noise(cw,ch,max(5,k*.3),seed+2,2)-.5)*w*.020;Y2=Y+(noise(cw,ch,k,seed+3,3)-.5)*w*.055+(noise(cw,ch,max(5,k*.3),seed+4,2)-.5)*w*.020
    S=[];N=26
    env=lambda u:max(0.,1-abs((u-peak)/(1-peak*np.sign(u-peak)) if abs(u)<=1 else 2)**1.35)
    for i in range(N):
        u=r.uniform(-.93,.93);e=env(u);R=w*r.uniform(.075,.150)*(.62+.55*e);top=max(R*.7,h*(.16+.84*e)-R);y=r.uniform(.25,1.)**.7*top;S.append((u*(w/2-R*.4),y,R*r.uniform(-.2,.55),R))
    for u in np.linspace(-.86,.86,9):R=w*.062*(1.15-.35*abs(u));S.append((u*w*.5,R*.62,0,R)) # base
    for u in np.linspace(-.62,.62,7): # relleno
        e=env(u)*h
        for q in(.22,.5,.74):R=max(w*.075,min(w*.13,e*.34));S.append((u*w*.5+r.uniform(-.02,.02)*w,max(R*.5,e*q-R*.3),-R*.35,R))
    Z=np.full((ch,cw),-1e6,np.float32);sd=np.full((ch,cw),1e6,np.float32)
    for x,y,z,R in S:
        dx,dy=X2-x,Y2-y;d2=dx*dx+dy*dy;q=R*R-d2;zz=np.where(q>0,z+np.sqrt(np.maximum(q,0)),-1e6);kk=R*.10;hh=np.clip(.5+.5*(zz-Z)/kk,0,1);Z=np.where((Z>-1e5)&(zz>-1e5),Z*(1-hh)+zz*hh+kk*hh*(1-hh),np.maximum(Z,zz));sd=np.minimum(sd,np.sqrt(d2)-R)
    # base casi plana con ligera ondulación
    fl=-(Y+(noise(cw,ch,w*.16,seed+5,2)-.5)*h*.10)+h*.03;sd=np.maximum(sd,fl);al=ss(1.4,-1.4,sd);Zs=blur(np.where(Z<-1e5,0,Z),max(1.4,w*.0105));gy,gx=np.gradient(Zs);nz=1/np.sqrt(1+gx*gx+gy*gy);nx,ny=-gx*nz,-gy*nz
    lam=nx*-.62+ny*-.58+nz*.42;v=np.clip(Y/h,0,1);xr=X/(w/2);t=lam*.92+.62*(v-.44)-.34*xr*shade-.02;t+=(noise(cw,ch,w*.20,seed+6,2)-.5)*.34;t=blur(t,max(1.,w*.0075))
    a=ss(.02,.50,t)[...,None];b=ss(.34,.80,t)[...,None];c=LAV+(MID-LAV)*a;c=c+(LIT-c)*b;c=c+(WARM-c)*(ss(-w*.020,0,sd)*b[...,0]*.55)[...,None];c=c+(MID-c)*(ss(.16,0,v)*.28)[...,None]
    ox=int(cxd*PX-cw/2);oy=int((1-based/58.4)*H-(ch-m));x0,x1=max(0,ox),min(W,ox+cw);y0,y1=max(0,oy),min(H,oy+ch)
    if x1<=x0 or y1<=y0:return
    A=al[y0-oy:y1-oy,x0-ox:x1-ox,None];im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-A)+c[y0-oy:y1-oy,x0-ox:x1-ox]*A
C=[(9,3.6,6,2.6,.1),(17,17,19,12.5,-.15),(33,7.5,8,3.8,.1),(41,27,11,6.5,.2),(52,13,17,10.5,.12),(66,4.5,6,2.4,0),(72,24,21,13,-.1),(88,9,9,4.6,.15),(97,31,12,7,.1),(108,14.5,18,11.5,-.2),(121,5,7,2.8,.1),(131,21,16,9.5,.15),(146,8,10,5,-.1),(155,28,15,9,.1),(167,13,17,10.5,.1),(174,3.8,6,2.4,0),(26,41,16,7,.1),(84,43,18,7.5,-.1),(140,42,17,7.5,.1)]
for i,c in enumerate(C):cloud(c[0],c[1],c[2],c[3],100+i*17,c[4],1.)
im=np.clip(im+(rng.random((H,W,1))-.5)*1.6,0,255).astype(np.uint8);out=sys.argv[1] if len(sys.argv)>1 else 'film/data/sky_day.jpg';Image.fromarray(im).save(out,quality=93,subsampling=0)
