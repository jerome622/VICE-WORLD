import numpy as np,math,sys,os
sys.path.insert(0,'.')
from glbw import write_glb2
OUT='../LesQuais-PC/SourceAssets/Phoque/'; os.makedirs(OUT,exist_ok=True)
def ellipsoid(c,ax,seg=14,ring=10):
    P=[];N=[];U=[];I=[]
    for j in range(ring+1):
        th=math.pi*j/ring
        for i in range(seg+1):
            ph=2*math.pi*i/seg
            d=np.array([math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th)])
            P.append(np.array(c)+d*np.array(ax)); n=d/np.array(ax); N.append(n/np.linalg.norm(n)); U.append((i/seg,j/ring))
    for j in range(ring):
        for i in range(seg):
            a=j*(seg+1)+i; I+= [a,a+1,a+seg+1,a+1,a+seg+2,a+seg+1]
    return P,N,U,I
def rot(P,N,ang_z=0,ang_x=0,ang_y=0):
    def R(a,ax):
        c,s=math.cos(a),math.sin(a)
        return {'z':np.array([[c,-s,0],[s,c,0],[0,0,1]]),'x':np.array([[1,0,0],[0,c,-s],[0,s,c]]),'y':np.array([[c,0,s],[0,1,0],[-s,0,c]])}[ax]
    M=R(ang_z,'z')@R(ang_y,'y')@R(ang_x,'x')
    return [M@p for p in P],[M@n for n in N]
body=[(0,0),(0.02,.05),(0.06,.085),(0.12,.11),(0.19,.105),(0.3,.16),(0.5,.25),(0.65,.225),(0.8,.15),(0.92,.08),(1.0,.04)]
def radius(t):
    xs=[b[0] for b in body]; ys=[b[1] for b in body]; return float(np.interp(t,xs,ys))
L=1.55; rings=44; seg=22
BP=[];BN=[];BU=[];BI=[]
for r in range(rings+1):
    t=r/rings; x=(t-0.5)*L; rad=radius(t); zc=0.035*math.sin(math.pi*t)-0.02*(t<0.2)
    for i in range(seg+1):
        a=2*math.pi*i/seg
        y=math.cos(a)*rad*1.0; z=math.sin(a)*rad*(0.88 if math.sin(a)>0 else 0.78)+zc
        BP.append(np.array([x,y,z])); n=np.array([0,math.cos(a),math.sin(a)*1.1]); BN.append(n/np.linalg.norm(n)); BU.append((t,i/seg))
for r in range(rings):
    for i in range(seg):
        a=r*(seg+1)+i; BI+=[a,a+seg+1,a+1,a+1,a+seg+1,a+seg+2]
# nageoires
FP=[];FN=[];FU=[];FI=[]
def add(e,rotz=0,rotx=0,roty=0,off=(0,0,0)):
    P,N,U,I=e; P,N=rot(P,N,rotz,rotx,roty); k=len(FP)
    FP.extend([p+np.array(off) for p in P]); FN.extend(N); FU.extend(U); FI.extend([i+k for i in I])
for s in (-1,1):
    add(ellipsoid((0,0,0),(0.17,0.045,0.012)),rotz=s*0.55+ (math.pi if False else 0),rotx=s*0.35,off=(-0.3,s*0.2,-0.12))   # avant
add(ellipsoid((0,0,0),(0.2,0.1,0.012)),rotz=0.6,off=(0.72,0.1,-0.01)); add(ellipsoid((0,0,0),(0.2,0.1,0.012)),rotz=-0.6,off=(0.72,-0.1,-0.01)) # arriere
DP=[];DN=[];DU=[];DI=[]
def addd(e,off):
    P,N,U,I=e; k=len(DP); DP.extend([np.array(p)+np.array(off) for p in P]); DN.extend(N); DU.extend(U); DI.extend([i+k for i in I])
addd(ellipsoid((0,0,0),(0.032,0.026,0.026)),(-0.74,0,0.0))  # museau
for s in (-1,1): addd(ellipsoid((0,0,0),(0.022,0.018,0.018)),(-0.62,s*0.065,0.06))  # yeux
def conv(P): P=np.array(P,np.float32); return P[:,[0,2,1]]
write_glb2(OUT+'Phoque.glb',[('Peau',conv(BP+FP),conv(BN+FN),BU+FU,BI+[i+len(BP) for i in FI]),('Noir',conv(DP),conv(DN),DU,DI)])
print('ok',len(BP+FP))
