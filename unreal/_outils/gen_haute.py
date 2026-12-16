# Haute-Ville : terrain IGN RGE ALTI (5 m) + batiments BD TOPO (emprises, altitudes sol/toit reelles), murs enterres de 1 m
import json,math,sys,glob,os,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb
from gen_bati_lib import earclip
lon0,lat0=1.60103559,50.73006517; x0,z0=495.446,-118.468; k=111320.0; kx=k*math.cos(math.radians(lat0))
loc=lambda lo,la:(x0+(lo-lon0)*kx, z0-(la-lat0)*k)
rl=json.load(open('ign/relief_est.json')); NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=np.array(rl['altitudeCm'],np.float32).reshape(NZ,NX)/100.
XMIN,XMAX,ZMIN,ZMAX=530.,1900.,-150.,800.
def G(x,z):   # surface exacte du maillage 5 m (triangles (a,c,b),(a,d,c))
    fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-1 or fz>=NZ-1: return None
    i=int(fx); j=int(fz); u=fx-i; v=fz-j; ha,hb,hc,hd=A[j,i],A[j,i+1],A[j+1,i+1],A[j+1,i]
    return float(ha+(hb-ha)*u+(hc-hb)*v if u>=v else ha+(hc-hd)*u+(hd-ha)*v)
gl=lambda x,y,z:(x-68.0,y,z+113.0)
PC={}
def put(c,mat,a,b,cc,want):
    n=np.cross(np.subtract(b,a),np.subtract(cc,a))
    if np.dot(n,want)<0: b,cc=cc,b
    V,T=PC.setdefault(c,{}).setdefault(mat,([],[])); q=len(V); V+=[a,b,cc]; T.append((q,q+1,q+2))
cell=lambda x,z:(int(x//100)+9,int(z//100)+9)
# --- terrain
SOL={}
def sput(c,a,b,cc):
    V,T=SOL.setdefault(c,([],[])); q=len(V); V+=[a,b,cc]; T.append((q,q+2,q+1))
for j in range(NZ-1):
    for i in range(NX-1):
        x=ox+i*sp; z=oz+j*sp
        if x<XMIN or x+sp>XMAX or z<ZMIN or z+sp>ZMAX: continue
        c=cell(x+sp/2,z+sp/2); a=gl(x,A[j,i],z); b=gl(x+sp,A[j,i+1],z); cc=gl(x+sp,A[j+1,i+1],z+sp); d=gl(x,A[j+1,i],z+sp)
        sput(c,a,cc,b); sput(c,a,d,cc)
# --- batiments
DEGAGE=[(1353.8,433.3,26.0)]  # (x,z,rayon m) : batiments retires autour du beffroi
bat=json.load(open('ign/bat.json',encoding='utf-8')); nb=0; kept=[]
for f in bat:
    p=f['properties']; g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    for poly in polys:
        r=[loc(q[0],q[1]) for q in poly[0]]
        if r[0]==r[-1]: r=r[:-1]
        if len(r)<3: continue
        cx=sum(q[0] for q in r)/len(r); cz=sum(q[1] for q in r)/len(r)
        if not (XMIN<cx<XMAX and ZMIN<cz<ZMAX): continue
        gs=[G(*q) for q in r]
        if any(v is None for v in gs): continue
        if p['cleabs'][-6:] in ('775241','108967','104829'): continue   # monuments modelises a part (gen_monu.py)
        if any(math.hypot(cx-ex,cz-ez)<er for ex,ez,er in DEGAGE): continue   # place du beffroi degagee (Tripo_Beffroi pose a la place)
        h=p.get('hauteur') or 6.0
        emin=p.get('altitude_minimale_toit'); emax=p.get('altitude_maximale_toit'); smin=p.get('altitude_minimale_sol')
        base=smin if smin is not None else min(gs)
        eave=emin if emin is not None else base+h
        if eave-base<2.5: eave=base+max(h,2.5)
        rise=(emax-emin) if (emax is not None and emin is not None) else None
        c=cell(cx,cz); area=sum(r[j][0]*r[(j+1)%len(r)][1]-r[(j+1)%len(r)][0]*r[j][1] for j in range(len(r)))
        k5=int(p['cleabs'][-3:])%5 if p['cleabs'][-3:].isdigit() else abs(hash(p['cleabs']))%5
        fm='F%d'%k5; rm='R%d'%k5
        for j in range(len(r)):
            a,b=r[j],r[(j+1)%len(r)]; dx,dz=b[0]-a[0],b[1]-a[1]; out=(dz,0,-dx) if area>0 else (-dz,0,dx)
            ya=min(gs[j],base)-1.0; yb=min(gs[(j+1)%len(r)],base)-1.0   # 1 m de fondations sous le sol
            put(c,fm,gl(a[0],ya,a[1]),gl(a[0],eave,a[1]),gl(b[0],eave,b[1]),out); put(c,fm,gl(a[0],ya,a[1]),gl(b[0],eave,b[1]),gl(b[0],yb,b[1]),out)
        xs=[q[0] for q in r]; zs=[q[1] for q in r]; w=min(max(xs)-min(xs),max(zs)-min(zs))
        pitched=(rise is not None and rise>0.6) or (rise is None and w<20 and h<22)
        if pitched:
            if rise is None or rise<0.6: rise=min(max(w*0.42,1.8),5.5)
            rise=min(rise,max(w*0.6,2.0))
            pts=np.array(r)-[cx,cz]; ev,evec=np.linalg.eigh(np.cov(pts.T)); u=evec[:,1]; v=evec[:,0]
            inner=[(cx+(u*(q@u)*0.94+v*(q@v)*0.06)[0],cz+(u*(q@u)*0.94+v*(q@v)*0.06)[1]) for q in pts]
            for j in range(len(r)):
                a,b=r[j],r[(j+1)%len(r)]; ia,ib=inner[j],inner[(j+1)%len(r)]; dx,dz=b[0]-a[0],b[1]-a[1]; out=(dz,.8,-dx) if area>0 else (-dz,.8,dx)
                put(c,rm,gl(a[0],eave,a[1]),gl(b[0],eave,b[1]),gl(ib[0],eave+rise,ib[1]),out); put(c,rm,gl(a[0],eave,a[1]),gl(ib[0],eave+rise,ib[1]),gl(ia[0],eave+rise,ia[1]),out)
            for t in earclip(inner): put(c,rm,*[gl(inner[q][0],eave+rise,inner[q][1]) for q in t],(0,1,0))
        else:
            for t in earclip(r): put(c,rm,*[gl(r[q][0],eave+.02,r[q][1]) for q in t],(0,1,0))
        nb+=1; kept.append(p['cleabs'])
D='../LesQuais-PC/SourceAssets/SecteurTemoin/'
for f in glob.glob(D+'HVBati_*.glb')+glob.glob(D+'HVSol_*.glb'): os.remove(f)
for c,P in sorted(PC.items()):
    write_glb(D+'HVBati_%d_%d.glb'%c,[(m,np.array(V,np.float32),np.array(T,np.uint32)) for m,(V,T) in sorted(P.items())])
for c,(V,T) in sorted(SOL.items()):
    write_glb(D+'HVSol_%d_%d.glb'%c,[('herbe',np.array(V,np.float32),np.array(T,np.uint32))])
json.dump(kept,open('ign/haute_ids.json','w'))
print('batiments',nb,'blocs bati',len(PC),'blocs sol',len(SOL))
