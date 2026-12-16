# Plage naturelle : le relief (Landscape) s'arrete net a x=-252 m, 3 m au-dessus de la mer. On prolonge le sable par une rampe douce qui plonge sous Mer_Manche (-2.15 m).
import sys,numpy as np
sys.path.insert(0,'.')
from glbr import read_glb
from glbw import write_glb2
j,pr=read_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/AbordsPlage.glb')
V=np.concatenate([q['P'][q['I'].reshape(-1)].reshape(-1,3) for q in (pr[0],pr[-1]) if q['mat'] in ('M_Abords_1','humide')]).astype(np.float64)
from scipy.spatial import cKDTree
E0=V[:,0].min(); Z0=V[:,2].min(); XM=V[:,0].max(); ZM=V[:,2].max(); print('bords ouest/nord',E0,Z0)
tree=cKDTree(V[:,[0,2]]); 
L=90.0; step=2.0
xs=np.arange(E0-L,XM+step,step); zs=np.arange(Z0-L,ZM+step,step)
SEA=-2.15; bottom=SEA-0.6
def hb(x,z):
    _,i=tree.query([min(max(x,E0),XM),min(max(z,Z0),ZM)]); return V[i,1]
G=np.full((len(xs),len(zs)),np.nan)
for i,x in enumerate(xs):
    for k,z in enumerate(zs):
        dx=max(E0+1-x,0); dz=max(Z0+1-z,0); d=np.hypot(dx,dz)
        if d<=0: continue                    # a l'interieur du sable existant : rien
        t=min(d/L,1); w=t*t*(3-2*t); G[i,k]=hb(x,z)*(1-w)+bottom*w
tris=[]
for i in range(len(xs)-1):
    for k in range(len(zs)-1):
        q=[G[i,k],G[i+1,k],G[i+1,k+1],G[i,k+1]]
        if np.isnan(q).any(): continue
        a=(xs[i],q[0],zs[k]); b=(xs[i+1],q[1],zs[k]); c=(xs[i+1],q[2],zs[k+1]); d_=(xs[i],q[3],zs[k+1])
        tris+=[(a,b,c),(a,c,d_)]
T=np.array(tris,np.float64)
nrm=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fl=nrm[:,1]<0; T[fl]=T[fl][:,[0,2,1],:]
# normales lisses (grille)
Vn=T.reshape(-1,3); key=np.round(Vn*100).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1)
fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); acc=np.zeros((inv.max()+1,3)); np.add.at(acc,inv,np.repeat(fn,3,axis=0)); acc/=np.maximum(np.linalg.norm(acc,axis=1,keepdims=True),1e-9); N=acc[inv].astype(np.float32).reshape(-1,3,3)
wet=(T[:,:,1].mean(1)<0.9)
def prim(name,mask):
    idx=np.where(mask)[0]; P=T[idx].reshape(-1,3).astype(np.float32); n=N[idx].reshape(-1,3)
    return (name,P,n,np.c_[P[:,0],P[:,2]].astype(np.float32),np.arange(len(P),dtype=np.uint32).reshape(-1,3))
out=[prim('sable',~wet)]
if wet.any(): out.append(prim('humide',wet))
write_glb2('../LesQuais-PC/SourceAssets/SecteurTemoin/PlagePente.glb',out)
print('tris',int((~wet).sum()),int(wet.sum()),'h',np.nanmin(G).round(2),np.nanmax(G).round(2))
