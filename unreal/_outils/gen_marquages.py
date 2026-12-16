# Marquages blancs reels : ligne centrale discontinue sur les axes principaux (primary/tertiary) + passages pietons situes dans le Landscape
import json,math,sys,glob,os,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb
S='../boulogne-quais/src/'
J=lambda f:json.load(open(S+f,encoding='utf-8'))
carte,rl,dc=J('carte.json'),J('relief-ign.json'),J('details-carte.json')
NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=rl['altitudeCm']
def H(x,z):   # surface exacte de Ville_Sol : quads de 4 m, triangles (a,c,b) et (a,d,c)
    fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-3 or fz>=NZ-3: return None
    i=int(fx//2)*2; j=int(fz//2)*2; u=(fx-i)/2.0; v=(fz-j)/2.0; g=lambda a,b:A[a*NX+b]/100.
    ha=g(j,i); hb=g(j,i+2); hc=g(j+2,i+2); hd=g(j+2,i)
    return ha+(hb-ha)*u+(hc-hb)*v if u>=v else ha+(hc-hd)*u+(hd-ha)*v
LX0,LX1,LZ0,LZ1=-185,319,-364.5,139.5
inl=lambda x,z:LX0<x<LX1 and LZ0<z<LZ1
OFF=0.12   # chaussee reelle ~ +10 cm sur la surface 4 m (mesure : 3,5 cm = enterre) ; +1,5 cm au-dessus
cells={}
def quad(c,a,b,cc,d):
    P=cells.setdefault(c,([],[])); k=len(P[0]); P[0].extend([a,b,cc,d]); P[1].extend([(k,k+2,k+1),(k,k+3,k+2)])
def gl(x,z,dy=0.0):
    h=H(x,z); h=0 if h is None else h
    return (x-68.0,h+OFF+dy,z+113.0)
def bar(cx,cz,dx,dz,L,W):   # rectangle centre (cx,cz), axe (dx,dz), longueur L, largeur W ; decoupe en tronçons de <=1 m pour suivre la pente
    px,pz=-dz,dx; n=max(1,math.ceil(L/1.0)); l=L/n
    for k in range(n):
        c=-L/2+(k+0.5)*l; mx,mz=cx+dx*c,cz+dz*c
        pts=[(mx-dx*l/2-px*W/2,mz-dz*l/2-pz*W/2),(mx+dx*l/2-px*W/2,mz+dz*l/2-pz*W/2),(mx+dx*l/2+px*W/2,mz+dz*l/2+pz*W/2),(mx-dx*l/2+px*W/2,mz-dz*l/2+pz*W/2)]
        quad((int(cx//100),int(cz//100)),*[gl(*p) for p in pts])
nd=0; nc=0; roads=[]
for kind,w,name,pts in carte['roads']:
    roads.append((kind,w,pts))
    if kind not in('primary','tertiary') or w<6: continue
    acc=0.0
    for i in range(len(pts)-1):
        x1,z1=pts[i]; x2,z2=pts[i+1]; L=math.hypot(x2-x1,z2-z1)
        if L<1e-6: continue
        dx,dz=(x2-x1)/L,(z2-z1)/L; t=0.0
        while t<L:
            ph=acc%9.0
            if ph<3.0:
                l=min(3.0-ph,L-t,3.0); cx=x1+dx*(t+l/2); cz=z1+dz*(t+l/2)
                if l>1.0: bar(cx,cz,dx,dz,l,0.15); nd+=1
            step=min(9.0-ph if ph>=3.0 else 3.0-ph, L-t)
            t+=max(step,0.05); acc+=max(step,0.05)
        # fin de segment
for x,z,al,w in dc['crossings']:
    if not inl(x,z): continue    # hors Landscape : deja dans Mobilier
    best=None
    for kind,rw,pts in roads:
        for i in range(len(pts)-1):
            x1,z1=pts[i]; x2,z2=pts[i+1]; L=math.hypot(x2-x1,z2-z1)
            if L<1e-6: continue
            t=max(0,min(1,((x-x1)*(x2-x1)+(z-z1)*(z2-z1))/L**2)); d=math.hypot(x-(x1+t*(x2-x1)),z-(z1+t*(z2-z1)))
            if best is None or d<best[0]: best=(d,(x2-x1)/L,(z2-z1)/L)
    if best is None or best[0]>25: continue
    _,dx,dz=best; px,pz=-dz,dx
    for k in range(int(w)):   # une barre par metre de chaussee, 3 m de long le long de la traversee
        off=(k-w/2+0.5)
        bar(x+dx*off,z+dz*off,px,pz,3.0,0.5); nc+=1
for f in glob.glob('../LesQuais-PC/SourceAssets/SecteurTemoin/Marquages_*.glb'): os.remove(f)
for (cx,cz),(V,T) in cells.items():
    write_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/Marquages_%d_%d.glb'%(cx+9,cz+9),[('marquage_blanc',np.array(V,np.float32),np.array(T,np.uint32))])
print('tirets',nd,'barres de passage',nc,'blocs',len(cells))
