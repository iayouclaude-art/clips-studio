# densidad.py <escultura.glb>…: dónde sale pixelada la textura de cada escultura (python -I). Lo que tenga menos de la mitad de la
# densidad normal se verá borroso de cerca (en Mozart, el cristal del autobús)
import sys,glob,os,json,struct
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def lee(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin_=b[20+n+8:]
    T={5123:np.uint16,5125:np.uint32,5126:np.float32,5121:np.uint8,5122:np.int16,5120:np.int8}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); c=C[a['type']]; t=T[a['componentType']]
        s=v.get('byteStride',0); 
        if s and s!=c*np.dtype(t).itemsize:
            raw=np.frombuffer(bin_,np.uint8,count=s*a['count'],offset=o).reshape(a['count'],s)[:,:c*np.dtype(t).itemsize]; r=raw.copy().view(t).reshape(-1,c)
        else: r=np.frombuffer(bin_,t,count=a['count']*c,offset=o).reshape(-1,c)
        r=r.astype(np.float64)
        if a.get('normalized'): r=r/np.iinfo(t).max
        return r
    out=[]
    for m in j['meshes']:
        for p in m['primitives']:
            at=p['attributes']
            if 'TEXCOORD_0' not in at: continue
            out.append((acc(at['POSITION']),acc(at['TEXCOORD_0']),acc(p['indices']).astype(int).reshape(-1,3)))
    return out
for f in sys.argv[1:]:
    n=os.path.basename(f)[:-4]; im=f[:-4]+'.jpg'
    if not os.path.exists(im): continue
    W,H=Image.open(im).size
    A=[];D=[];CC=[]
    for P,U,I in lee(f):
        U=U*[W,H]; a=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1)/2
        u=U[I[:,1]]-U[I[:,0]]; v=U[I[:,2]]-U[I[:,0]]; b=np.abs(u[:,0]*v[:,1]-u[:,1]*v[:,0])/2
        A.append(a); D.append(np.sqrt(b/np.maximum(a,1e-12))); CC.append(P[I].mean(1))
    if not A: continue
    A=np.concatenate(A);D=np.concatenate(D);CC=np.concatenate(CC)
    o=np.argsort(D); c=np.cumsum(A[o])/A.sum(); med=D[o][np.searchsorted(c,0.5)]
    mal=D<0.45*med; fr=A[mal].sum()/A.sum()
    q=''
    if fr>0.004:
        w=A[mal]; lo=np.percentile(CC[mal],5,axis=0); hi=np.percentile(CC[mal],95,axis=0); q='  zona x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f'%(lo[0],hi[0],lo[1],hi[1],lo[2],hi[2])
    print('%-14s %5d px  mediana %4d px/m  mal %5.2f%%  mín %4d%s'%(n,W,med,100*fr,D[o][np.searchsorted(c,0.002)],q))
