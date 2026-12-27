"""Dónde caen puntos del mundo en el cuadro (vertical 9:16). uso: cam.py "px,py,pz>lx,ly,lz@fov" nombre=x,y,z …
Sale u (-1 izquierda … 1 derecha), v (-1 abajo … 1 arriba), distancia y cuánto alto del cuadro ocupa 1.68 m ahí."""
import sys, math
def cam(s):
    a,b=s.split('>'); b,f=b.split('@')
    return [float(x) for x in a.split(',')],[float(x) for x in b.split(',')],float(f)
def sub(a,b): return [x-y for x,y in zip(a,b)]
def cr(a,b): return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def nz(a):
    n=math.sqrt(sum(x*x for x in a)); return [x/n for x in a]
def dot(a,b): return sum(x*y for x,y in zip(a,b))
P=[]
C=[]
for a in sys.argv[1:]:
    if '>' in a: C.append(cam(a))
    else:
        n,p=a.split('='); P.append((n,[float(x) for x in p.split(',')]))
for pos,look,fov in C:
    d=nz(sub(look,pos)); r=nz(cr(d,[0,1,0])); u=cr(r,d); t=math.tan(math.radians(fov/2))
    print('cam',pos,'>',look,'@',fov)
    for n,p in P:
        q=sub(p,pos); z=dot(q,d)
        if z<=0: print('  ',n,'detrás'); continue
        print('   %-12s u %6.2f  v %6.2f  dist %5.1f  persona %4.0f%%'%(n,dot(q,r)/(z*t*9/16),dot(q,u)/(z*t),z,100*1.68/(2*z*t)))
