# Bordures de trottoir 3D le long des bords de voirie reels (voirie-detaillee.json 'curbs') : pierre 18 cm de large, 14 cm au-dessus du sol
import json,math,sys,glob,os,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb
S='../boulogne-quais/src/'
vo=json.load(open(S+'voirie-detaillee.json',encoding='utf-8')); rl=json.load(open(S+'relief-ign.json',encoding='utf-8'))
NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=rl['altitudeCm']
def H(x,z):
    fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-1 or fz>=NZ-1: return None
    i=int(fx); j=int(fz); u=fx-i; v=fz-j; g=lambda a,b:A[a*NX+b]
    return (g(j,i)*(1-u)*(1-v)+g(j,i+1)*u*(1-v)+g(j+1,i)*(1-u)*v+g(j+1,i+1)*u*v)/100.
F=[0,1,3,0,3,2, 4,6,7,4,7,5, 0,4,5,0,5,1, 2,3,7,2,7,6, 0,2,6,0,6,4, 1,5,7,1,7,3]
cells={}
def inpoly(x,z,r):
    c=False
    for i in range(len(r)):
        x1,z1=r[i]; x2,z2=r[(i+1)%len(r)]
        if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1)+x1: c=not c
    return c
ROADS=[p[0] if isinstance(p[0][0],list) else p for p in vo["road"]]
def on_road(x,z): return any(inpoly(x,z,r) for r in ROADS)
nskip=0
def pieces():
    for x1,z1,x2,z2,nx,nz in vo['curbs']:
        L0=math.hypot(x2-x1,z2-z1)
        if L0<0.4: continue
        n=max(1,math.ceil(L0/2.0))   # morceaux de 2 m max : suivent la pente du terrain
        for k in range(n):
            a,b_=k/n,(k+1)/n
            yield x1+(x2-x1)*a,z1+(z2-z1)*a,x1+(x2-x1)*b_,z1+(z2-z1)*b_,nx,nz
for x1,z1,x2,z2,nx,nz in pieces():
    L=math.hypot(x2-x1,z2-z1)
    mx,mz=(x1+x2)/2,(z1+z2)/2; hm=H(mx,mz); ha_=H(x1,z1); hb_=H(x2,z2)
    if hm is None or ha_ is None or hb_ is None: continue
    if on_road(mx+nx*0.4,mz+nz*0.4) and on_road(mx-nx*0.4,mz-nz*0.4): nskip+=1; continue   # bordure au milieu de la chaussee
    ux,uz=(x2-x1)/L,(z2-z1)/L; px,pz=-uz,ux; w=0.09
    V=[]
    for a in (-1,1):          # 0..3 bas, 4..7 haut ; ordre (a,b,k)
        for b in (-1,1):
            for k in (0,1):
                x=mx+ux*(L/2+0.02)*a+px*w*b; z=mz+uz*(L/2+0.02)*a+pz*w*b
                V.append((x-68.0,(ha_ if a<0 else hb_)-0.10+0.18*k,z+113.0))   # chaque extremite suit le sol : le troncon prend la pente   # 14 cm au-dessus du sol (20 - 6 enterres)
    c=(int(mx//100),int(mz//100)); P=cells.setdefault(c,([],[])); k0=len(P[0]); P[0].extend(V)
    P[1].extend((k0+F[i],k0+F[i+2],k0+F[i+1]) for i in range(0,36,3))   # repere (u,p,haut) gauche : on inverse l'enroulement pour avoir les normales vers l'exterieur
for f in glob.glob('../LesQuais-PC/SourceAssets/SecteurTemoin/Bordures_*.glb'): os.remove(f)
for (cx,cz),(V,T) in cells.items():
    write_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/Bordures_%d_%d.glb'%(cx+9,cz+9),[('bordure',np.array(V,np.float32),np.array(T,np.uint32))])
print('tronçons au milieu de la chaussée supprimés',nskip); print('bordures',len(vo['curbs']),'blocs',len(cells))
