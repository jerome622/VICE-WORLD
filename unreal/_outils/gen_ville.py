import json,math,sys,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb
S='../boulogne-quais/src/'
J=lambda f:json.load(open(S+f,encoding='utf-8'))
carte,rl=J('carte.json'),J('relief-ign.json')
NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=np.array(rl['altitudeCm'],np.float32).reshape(NZ,NX)/100.
# rectangle du paysage Unreal (en coordonnees prototype)
LX0,LX1=(-25200+6800)/100,(25200+6800)/100; LZ0,LZ1=(-25200-11300)/100,(25200-11300)/100
def inside_land(x,z): return LX0+2<x<LX1-2 and LZ0+2<z<LZ1-2
def pip(px,pz,ring):
    r=np.array(ring); x=r[:,0]; z=r[:,1]; inside=np.zeros(px.shape,bool)
    for i in range(len(r)-1):
        x1,z1,x2,z2=x[i],z[i],x[i+1],z[i+1]
        cond=((z1>pz)!=(z2>pz))
        xin=(x2-x1)*(pz-z1)/np.where(z2-z1==0,1e-9,z2-z1)+x1
        inside^=cond&(px<xin)
    return inside
STEP=1  # pas relief : 2 m (resolution des donnees)
xs=np.arange(0,NX-1,STEP); zs=np.arange(0,NZ-1,STEP)
cx=ox+(xs+STEP/2)*sp; cz=oz+(zs+STEP/2)*sp
GX,GZ=np.meshgrid(cx,cz)
land=np.zeros(GX.shape,bool)
for ring in carte['land']: land|=pip(GX,GZ,ring[0])
for ring in carte['land'][1:]:
    pass
label=np.zeros(GX.shape,np.uint8)  # 0 sol urbain, 1 herbe, 2 sable, 3 dalles(place), 4 parking
code={'green':1,'beach':2,'plaza':3,'parking':4}
for kind,rings in carte['surfaces']:
    m=pip(GX,GZ,rings[0])
    for hole in rings[1:]: m&=~pip(GX,GZ,hole)
    label[m]=code.get(kind,0)
def Hz(ix,iz): return float(A[min(iz,NZ-1),min(ix,NX-1)])
prims={k:([],[]) for k in ['sol','herbe','sable','place','route','trottoir']}
names={0:'sol',1:'herbe',2:'sable',3:'place',4:'sol'}
def gl(x,y,z): return (x-68.0,y,z+113.0)
import json as _j
_c=_j.load(open('../boulogne-quais/src/carte.json',encoding='utf-8')); _fp=_j.load(open('../boulogne-quais/src/emprises-ign.json',encoding='utf-8'))
BB=[]
for _i,_b in enumerate(_c['buildings']):
    _r=_fp.get(str(_i),{}).get('rings',_b[3])[0]
    BB.append((min(p[0] for p in _r)-1,min(p[1] for p in _r)-1,max(p[0] for p in _r)+1,max(p[1] for p in _r)+1,_r))
def under(x,z):
    for x0,z0,x1,z1,r in BB:
        if x0<=x<=x1 and z0<=z<=z1 and pip(x,z,r): return True
    return False
nlow=0
def Hl(ix,iz):
    global nlow
    h=Hz(ix,iz)
    if under(ox+ix*sp,oz+iz*sp): nlow+=1; return h-0.35
    return h
nt=0
for j,iz in enumerate(zs):
    for i,ix in enumerate(xs):
        if not land[j,i]: continue
        x0=ox+ix*sp; x1=ox+(ix+STEP)*sp; z0=oz+iz*sp; z1=oz+(iz+STEP)*sp
        if LX0<=x0 and x1<=LX1 and LZ0<=z0 and z1<=LZ1: continue   # deja couvert par le paysage
        V,T=prims[names[label[j,i]]]
        a=gl(x0,Hl(ix,iz),z0); b=gl(x1,Hl(ix+STEP,iz),z0); c=gl(x1,Hl(ix+STEP,iz+STEP),z1); d=gl(x0,Hl(ix,iz+STEP),z1)
        k=len(V); V+= [a,b,c,d]; T+= [(k,k+2,k+1),(k,k+3,k+2)]; nt+=2
# rues et trottoirs hors paysage (donnees OpenStreetMap de la carte)
W={'primary':8.0,'tertiary':7.0,'residential':6.0,'service':4.2,'unclassified':5.0,'cycleway':2.5,'footway':2.2,'pedestrian':5.0,'path':1.6,'steps':2.5}
def ground(x,z):
    fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-1 or fz>=NZ-1: return 0.
    i=int(fx); j=int(fz); u=fx-i; v=fz-j
    return float(A[j,i]*(1-u)*(1-v)+A[j,i+1]*u*(1-v)+A[j+1,i]*(1-u)*v+A[j+1,i+1]*u*v)
nr=0
for kind,wd,name,pts in carte['roads']:
    if kind=='steps': continue
    w=W.get(kind,wd or 4.0); walk=kind in('footway','pedestrian','path','cycleway')
    mat='trottoir' if walk else 'route'
    for p,q in zip(pts[:-1],pts[1:]):
        if inside_land((p[0]+q[0])/2,(p[1]+q[1])/2): continue
        dx,dz=q[0]-p[0],q[1]-p[1]; L=math.hypot(dx,dz)
        if L<.05: continue
        n=(-dz/L,dx/L)
        for lat,mm,wid,dy in ([(0,mat,w,.06)] if walk else [(0,'route',w,.06),(w/2+1.1,'trottoir',2.2,.12),(-(w/2+1.1),'trottoir',2.2,.12)]):
            V,T=prims[mm]
            def pt(t,o): 
                x=p[0]+dx*t+n[0]*(lat+o); z=p[1]+dz*t+n[1]*(lat+o); return gl(x,ground(x,z)+dy,z)
            k=len(V); V+=[pt(0,-wid/2),pt(1,-wid/2),pt(1,wid/2),pt(0,wid/2)]; T+=[(k,k+2,k+1),(k,k+3,k+2)]; nr+=2
out=[(m,np.array(V,np.float32),np.array(T,np.uint32)) for m,(V,T) in prims.items() if V]
print('sommets abaisses sous les murs:',nlow)
write_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/VilleSol.glb',out)
print('sol triangles',nt,'routes',nr,[ (m,len(T)) for m,V,T in out])
