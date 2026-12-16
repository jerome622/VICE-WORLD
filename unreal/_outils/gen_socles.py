# Socles de quai en pierre sous les batiments reels situes hors du relief (sinon ils flottent sur la mer)
import re,numpy as np,sys
sys.path.insert(0,'.')
from glbw import write_glb2
B=[]
for l in open('bl.log',encoding='utf-8',errors='ignore'):
    m=re.search(r'LQM B (Bati_Reel_\d+) c=\((-?\d+),(-?\d+),(-?\d+)\) e=\((\d+),(\d+),(\d+)\)',l)
    if m: B.append((m.group(1),)+tuple(int(x) for x in m.groups()[1:]))
P=[];N=[];UV=[];I=[];n=0
for name,cx,cy,cz,ex,ey,ez in B:
    zb=cz-ez
    if zb>=20 or (abs(cx)<250 and abs(cy)<250): continue
    x0,x1,y0,y1=cx-ex-1,cx+ex+1,cy-ey-1,cy+ey+1; z0,z1=-4.0,zb+0.3
    for nrm,quad in (((0,1,0),[(x0,z1,y0),(x0,z1,y1),(x1,z1,y1),(x1,z1,y0)]),((0,0,-1),[(x0,z0,y0),(x1,z0,y0),(x1,z1,y0),(x0,z1,y0)]),((0,0,1),[(x1,z0,y1),(x0,z0,y1),(x0,z1,y1),(x1,z1,y1)]),((-1,0,0),[(x0,z0,y1),(x0,z0,y0),(x0,z1,y0),(x0,z1,y1)]),((1,0,0),[(x1,z0,y0),(x1,z0,y1),(x1,z1,y1),(x1,z1,y0)])):
        k=len(P); P+=quad; N+=[nrm]*4; UV+=[(q[0]*0.5+q[2]*0.5,q[1]*0.5) for q in quad]; I+=[(k,k+1,k+2),(k,k+2,k+3)]; k2=len(P); P+=quad[::-1]; N+=[tuple(-c for c in nrm)]*4; UV+=[(q[0]*0.5+q[2]*0.5,q[1]*0.5) for q in quad[::-1]]; I+=[(k2,k2+1,k2+2),(k2,k2+2,k2+3)]
    n+=1; print(name,'socle',z0,z1)
write_glb2('../LesQuais-PC/SourceAssets/SecteurTemoin/Socles.glb',[('quai_pierre',P,N,UV,I)]); print('socles',n)
