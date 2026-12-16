# Plage continue : dans le polygone 'beach' de la carte, le sol Abords (prim 0) descend en pente douce vers Mer_Manche depuis la promenade (bords ouest/nord = cote mer)
import sys,json,numpy as np
sys.path.insert(0,'.')
from glbr import read_glb
from glbw import write_glb2
S_='../boulogne-quais/src/'
carte=json.load(open(S_+'carte.json',encoding='utf-8'))
def pip(px,pz,ring):
    r=np.array(ring); x=r[:,0]; z=r[:,1]; ins=np.zeros(px.shape,bool)
    for i in range(len(r)-1):
        x1,z1,x2,z2=x[i],z[i],x[i+1],z[i+1]
        cond=((z1>pz)!=(z2>pz)); xin=(x2-x1)*(pz-z1)/np.where(z2-z1==0,1e-9,z2-z1)+x1; ins^=cond&(px<xin)
    return ins
j,pr=read_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/Abords.glb')
p0=pr[0]; I=p0['I'].reshape(-1); P=p0['P'].astype(np.float64).copy(); N0=p0['N']; UV0=p0['UV']
gx,gz=P[:,0],P[:,2]; x,z=gx+68,gz-113
beach=np.zeros(len(P),bool)
for kind,rings in carte['surfaces']:
    if kind!='beach': continue
    m=pip(x,z,rings[0])
    for hole in rings[1:]: m&=~pip(x,z,hole)
    beach|=m
print('sommets plage',int(beach.sum()),'/',len(P))
E0,Z0=gx.min(),gz.min(); S=120.0; HS=-2.3
s=np.minimum(gx-E0,gz-Z0); t=np.clip(s/S,0,1); g=t*t*(3-2*t)
h0=P[:,1]; hn=HS+(h0-HS)*g
P[beach,1]=np.minimum(h0[beach],hn[beach]); print('plage h',P[beach,1].min().round(2),P[beach,1].max().round(2))
# normales lisses (sommets soudes)
T=P[I].reshape(-1,3,3); fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])
acc=np.zeros_like(P); 
for k in range(3): np.add.at(acc,I.reshape(-1,3)[:,k],fn)
nn=np.linalg.norm(acc,axis=1,keepdims=True); N=(acc/np.maximum(nn,1e-9)).astype(np.float32); N[nn[:,0]<1e-9]=[0,1,0]
tri=I.reshape(-1,3); wet=(P[tri,1].mean(1)<0.9)&beach[tri].all(1)
def sub(mask,name):
    idx=np.unique(tri[mask].reshape(-1)); mp=-np.ones(len(P),np.int64); mp[idx]=np.arange(len(idx))
    return (name,P[idx].astype(np.float32),N[idx],UV0[idx],mp[tri[mask]].astype(np.uint32))
out=[sub(~wet,p0['mat'])]+[(q['mat'],q['P'],q['N'],q['UV'],q['I']) for q in pr[1:]]+([sub(wet,'humide')] if wet.any() else [])
write_glb2('../LesQuais-PC/SourceAssets/SecteurTemoin/AbordsPlage.glb',out); print('tris sec/hum',int((~wet).sum()),int(wet.sum()))
