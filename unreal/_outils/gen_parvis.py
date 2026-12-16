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
def gl(x,y,z): return (x-68.0,y,z+113.0)
def Hz(ix,iz): return float(A[min(iz,NZ-1),min(ix,NX-1)])
V=[];T=[]
for j,iz in enumerate(zs):
    for i,ix in enumerate(xs):
        if label[j,i]!=3 or not land[j,i]: continue
        x0=ox+ix*sp; x1=ox+(ix+STEP)*sp; z0=oz+iz*sp; z1=oz+(iz+STEP)*sp
        if not (LX0<=x0 and x1<=LX1 and LZ0<=z0 and z1<=LZ1): continue
        d=0.18
        k=len(V); V+=[gl(x0,Hz(ix,iz)+d,z0),gl(x1,Hz(ix+STEP,iz)+d,z0),gl(x1,Hz(ix+STEP,iz+STEP)+d,z1),gl(x0,Hz(ix,iz+STEP)+d,z1)]; T+=[(k,k+2,k+1),(k,k+3,k+2)]
print('cells',len(T)//2)
from glbw import write_glb
write_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/ParvisDalles.glb',[('place',V,T)])
