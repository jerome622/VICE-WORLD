# Sol de remplissage sous la Haute-Ville : relief IGN RGE ALTI (5 m) abaisse de 1 m, la ou le terrain depasse 8 m. Comble les trous de HV_Sol/Ville_Sol (on voyait Mer_Manche a travers).
import json,numpy as np
from glbw import write_glb
rl=json.load(open('ign/relief_est.json')); NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=np.array(rl['altitudeCm'],np.float32).reshape(NZ,NX)/100.
gl=lambda x,y,z:(x-68.0,y,z+113.0)
V=[];T=[]
for j in range(NZ-1):
    for i in range(NX-1):
        x0=ox+i*sp; z0=oz+j*sp
        if not (1100<=x0<=1850 and 0<=z0<=650): continue
        c=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
        if min(A[b,a] for a,b in c)<8: continue
        p=[gl(ox+a*sp,float(A[b,a])-1.0,oz+b*sp) for a,b in c]; k=len(V); V+=p
        for t in ((0,2,1),(0,3,2)):   # sens anti-horaire vu de dessus (y haut)
            a_,b_,c_=[np.array(V[k+q]) for q in t]
            if np.cross(b_-a_,c_-a_)[1]<0: t=(t[0],t[2],t[1])
            T.append((k+t[0],k+t[1],k+t[2]))
V=np.array(V,np.float32); T=np.array(T,np.uint32); print('sommets',len(V),'triangles',len(T))
assert len(T)>1000 and all(np.cross(V[b]-V[a],V[c]-V[a])[1]>=0 for a,b,c in T[:200])
write_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/HVFill.glb',[('sol',V,T)])
