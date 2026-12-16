# Bassin exterieur des phoques accole au mur cote mer de Nausicaa : muret pierre 90 cm + garde-corps verre, placette en arc, 4 marches, rochers
import json,math,sys,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb2
from gen_bati_lib import earclip
S_='../boulogne-quais/src/'
rl=json.load(open(S_+'relief-ign.json')); NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=np.array(rl['altitudeCm'],np.float32).reshape(NZ,NX)/100.
def G(x,z):
    fx=(x-ox)/sp; fz=(z-oz)/sp; i=int(fx); j=int(fz); u=fx-i; v=fz-j
    return float(A[j,i]*(1-u)*(1-v)+A[j,i+1]*u*(1-v)+A[j+1,i]*(1-u)*v+A[j+1,i+1]*u*v)
gl=lambda x,y,z:(x-68.0,y,z+113.0)
M={}
def put(mat,a,b,c,want):
    n=np.cross(np.subtract(b,a),np.subtract(c,a))
    if np.dot(n,want)<0: b,c=c,b
    V,T=M.setdefault(mat,([],[])); k=len(V); V+=[a,b,c]; T.append((k,k+1,k+2))
def quad(mat,a,b,c,d_,want): put(mat,a,b,c,want); put(mat,a,c,d_,want)
def prism(mat,poly,z0,z1,top=True):
    ar=sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly)))
    for i in range(len(poly)):
        a,b=poly[i],poly[(i+1)%len(poly)]; dx,dz=b[0]-a[0],b[1]-a[1]; out=(dz,0,-dx) if ar>0 else (-dz,0,dx)
        quad(mat,gl(a[0],z0,a[1]),gl(a[0],z1,a[1]),gl(b[0],z1,b[1]),gl(b[0],z0,b[1]),out)
    if top:
        for t in earclip(poly): put(mat,*[gl(poly[q][0],z1,poly[q][1]) for q in t],(0,1,0))
# repere : arete du mur la plus proche du bloc, exterieur = cote ouest (mer)
Pa=np.array([-0.6,-188.6]); Pb=np.array([1.2,-176.6]); u=(Pb-Pa)/np.linalg.norm(Pb-Pa); nrm=np.array([-u[1],u[0]])
if nrm[0]>0: nrm=-nrm
loc=lambda s,d:tuple(Pa+u*s+nrm*d)
g=max(G(*loc(s,d)) for s in (0,6,12) for d in (0,4,8))+0.02
print('g',round(g,2))
Z0=g-1.6; WH=g+0.9; GH=1.0
def rect(s0,s1,d0,d1): return [loc(s0,d0),loc(s1,d0),loc(s1,d1),loc(s0,d1)]
# fond + eau
S0,S1,D1=0.3,11.8,7.4
poly=rect(S0,S1,0,D1)
for t in earclip(poly): put('fond',*[gl(poly[q][0],g+0.45,poly[q][1]) for q in t],(0,1,0))
for t in earclip(poly): put('eau',*[gl(poly[q][0],g+0.78,poly[q][1]) for q in t],(0,1,0))
# muret 90 cm : deux extremites + cote visiteurs (avec trouee pour les marches)
th=0.4
walls=[(S0-th,S0,0,D1+th),(S1,S1+th,0,D1+th),(S0,4.1,D1,D1+th),(8.1,S1,D1,D1+th)]
for s0,s1,d0,d1 in walls: prism('mur_pierre',rect(s0,s1,d0,d1),Z0,WH)
# placette en arc (rayon 3,7) rehaussee a 90 cm, accrochee au muret cote visiteurs
C=(6.05,6.8); Rr=3.7
arc=[(C[0]-Rr*math.cos(t*math.pi/24),C[1]-Rr*math.sin(t*math.pi/24)) for t in range(25)]  # de s=2.35 -> 9.75 en passant par d=3.1
plat=[(2.35,D1)]+arc+[(9.75,D1)]
platl=[loc(s,d) for s,d in plat]
prism('dalle_parvis',platl,Z0,WH)
# 4 marches larges de 4 m
for k in range(4):
    lbox=rect(4.1,8.1,D1+0.3*k,D1+1.2)
    prism('marche',lbox,Z0,WH-0.225*(k+1))
# garde-corps verre 1 m sur l'arc (double face) + lisse
def glass(p0,p1,z):
    a=gl(p0[0],z,p0[1]); b=gl(p1[0],z,p1[1]); c=gl(p1[0],z+GH,p1[1]); d_=gl(p0[0],z+GH,p0[1])
    nx,nz=-(p1[1]-p0[1]),(p1[0]-p0[0])
    quad('vitrage',a,b,c,d_,(nx,0,nz)); quad('vitrage',a,d_,c,b,(-nx,0,-nz))
    e=0.04; q=[gl(p0[0],z+GH,p0[1]),gl(p1[0],z+GH,p1[1])]
    quad('cadre',(q[0][0],z+GH,q[0][2]),(q[1][0],z+GH,q[1][2]),(q[1][0],z+GH+e,q[1][2]),(q[0][0],z+GH+e,q[0][2]),(0,1,0))
al=[loc(s,d) for s,d in arc]
for p0,p1 in zip(al[:-1],al[1:]): glass(p0,p1,WH)
for s0,s1,d0,d1 in walls[2:]:   # cote visiteurs : verre sur le muret
    glass(loc(s0,d1),loc(s1,d1),WH)
glass(loc(S0,D1+th),loc(S0,0),WH); glass(loc(S1,0),loc(S1,D1+th),WH)
# rochers (blobs facettes) dans l'eau
rng=np.random.default_rng(7)
def rock(cs,cd,r,h):
    ctr=np.array(loc(cs,cd)); rings=7; seg=9; V=[]
    for i in range(rings+1):
        ph=math.pi/2*i/rings   # demi-sphere
        for j in range(seg):
            th_=2*math.pi*j/seg; rr=r*math.cos(ph)*(0.8+0.4*rng.random()); V.append((ctr[0]+rr*math.cos(th_),g+0.5+h*math.sin(ph)*(0.85+0.3*rng.random()),ctr[1]+rr*math.sin(th_)))
    for i in range(rings):
        for j in range(seg):
            a=V[i*seg+j]; b=V[i*seg+(j+1)%seg]; c=V[(i+1)*seg+(j+1)%seg]; d_=V[(i+1)*seg+j]
            cen=np.mean([a,b,c,d_],axis=0); want=(cen[0]-ctr[0],cen[1]-(g+0.5),cen[2]-ctr[1])
            put('roche',gl(a[0],a[1],a[2]),gl(b[0],b[1],b[2]),gl(c[0],c[1],c[2]),want) if False else None
            A_=(a[0],a[1],a[2]);B_=(b[0],b[1],b[2]);C_=(c[0],c[1],c[2]);D_=(d_[0],d_[1],d_[2])
            put('roche',gl(A_[0],A_[1],A_[2]-0)[:3] if False else (A_[0]-68.0,A_[1],A_[2]+113.0),(B_[0]-68.0,B_[1],B_[2]+113.0),(C_[0]-68.0,C_[1],C_[2]+113.0),want)
            put('roche',(A_[0]-68.0,A_[1],A_[2]+113.0),(C_[0]-68.0,C_[1],C_[2]+113.0),(D_[0]-68.0,D_[1],D_[2]+113.0),want)
for cs,cd,r,h in ((1.6,1.4,1.3,1.1),(2.9,0.9,0.9,0.8),(10.4,1.6,1.4,1.2),(9.3,0.8,0.8,0.7),(1.5,5.6,1.0,0.9),(10.5,5.8,1.1,1.0),(6.0,0.9,0.9,0.6)):
    rock(cs,cd,r,h)
def build(m,V,T):
    P=np.array(V,np.float32); tri=P.reshape(-1,3,3); fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]); fu=fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-9)
    N=np.repeat(fu,3,axis=0); UV=np.zeros((len(P),2),np.float32); a=np.abs(N); ax=a.argmax(1)
    UV[ax==1]=P[ax==1][:,[0,2]]; UV[ax==0]=P[ax==0][:,[2,1]]; UV[ax==2]=P[ax==2][:,[0,1]]
    return (m,P,N.astype(np.float32),UV,np.array(T,np.uint32))
write_glb2('../LesQuais-PC/SourceAssets/SecteurTemoin/Bassin.glb',[build(m,V,T) for m,(V,T) in sorted(M.items())])
print('tris',{m:len(T) for m,(V,T) in M.items()})
