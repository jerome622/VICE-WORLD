import json,math,sys,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb
S='../boulogne-quais/src/'
J=lambda f:json.load(open(S+f,encoding='utf-8'))
carte,ign,fp,sv,rl=J('carte.json'),J('hauteurs-ign.json'),J('emprises-ign.json'),J('inventaire-bati.json'),J('relief-ign.json')
NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=np.array(rl['altitudeCm'],np.float32).reshape(NZ,NX)/100.
def H(x,z):
    fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-1 or fz>=NZ-1: return None
    i=int(fx); j=int(fz); u=fx-i; v=fz-j
    return float(A[j,i]*(1-u)*(1-v)+A[j,i+1]*u*(1-v)+A[j+1,i]*(1-u)*v+A[j+1,i+1]*u*v)
def base(r):
    l=sorted(h for h in (H(x,z) for x,z in r[0][:-1]) if h is not None)
    return l[int(len(l)*.45)] if l else None
B=[]
for i,(h,label,k,rings) in enumerate(carte['buildings']):
    B.append(dict(h=ign.get(str(i),{}).get('eave',h),label=label,k=k,rings=fp.get(str(i),{}).get('rings',rings),rise=ign.get(str(i),{}).get('roof')))
for i in range(sv['countBefore'],sv['countAfter']):
    b=sv['buildings'][str(i)]; B.append(dict(h=b['height'],label='',k=b['style'],rings=b['rings'],rise=b.get('rise')))
for i,b in enumerate(B):
    d=sv['buildings'].get(str(i),{})
    if d.get('elevation')=='ign-absolute':
        bs=base(b['rings'])
        if bs is not None: b['h']=d['eaveY']-bs
        if d.get('ridgeY') is not None and 'eaveY' in d: b['rise']=d['ridgeY']-d['eaveY']
    if b['rise'] is None and ign.get(str(i),{}).get('roof')==0: b['rise']=0
cab={605,606,607,608,609}
PC={}; CELL=None  # cellule 100 m -> materiau -> [verts, tris]
def put(mat,a,b,c,want):
    n=np.cross(np.subtract(b,a),np.subtract(c,a))
    if np.dot(n,want)<0: b,c=c,b
    V,T=PC.setdefault(CELL,{}).setdefault(mat,([],[])); k=len(V); V+= [a,b,c]; T.append((k,k+1,k+2))
def gl(x,y,z): return (x-68.0,y,z+113.0)  # prototype (x, altitude, z) -> glTF metres
def earclip(pts):
    idx=list(range(len(pts))); out=[]
    def cr(a,b,c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    s=sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts)))
    sg=1 if s>0 else -1; g=0
    while len(idx)>3 and g<5000:
        g+=1; ok=False
        for n,i in enumerate(idx):
            a,b,c=pts[idx[n-1]],pts[i],pts[idx[(n+1)%len(idx)]]
            if cr(a,b,c)*sg<=1e-9: continue
            if any(j not in(idx[n-1],i,idx[(n+1)%len(idx)]) and cr(a,b,pts[j])*sg>=0 and cr(b,c,pts[j])*sg>=0 and cr(c,a,pts[j])*sg>=0 for j in idx): continue
            out.append((idx[n-1],i,idx[(n+1)%len(idx)])); idx.pop(n); ok=True; break
        if not ok: break
    if len(idx)==3: out.append(tuple(idx))
    return out
n_in=0
for i,b in enumerate(B):
    if b['label']=='nausicaa' or i in cab: continue
    r=[tuple(p) for p in b['rings'][0]]
    if r[0]==r[-1]: r=r[:-1]
    if len(r)<3: continue
    bs=base(b['rings'])
    if bs is None: continue
    ue=[(100*x-6800,100*z+11300) for x,z in r]
    n_in+=1; CELL=(int(sum(p[0] for p in r)/len(r)//100),int(sum(p[1] for p in r)/len(r)//100))
    k=b['k']%5; top=bs+b['h']
    area=sum(r[j][0]*r[(j+1)%len(r)][1]-r[(j+1)%len(r)][0]*r[j][1] for j in range(len(r)))
    cx=sum(p[0] for p in r)/len(r); cz=sum(p[1] for p in r)/len(r)
    fm='F%d'%k
    for j in range(len(r)):
        a,c=r[j],r[(j+1)%len(r)]
        ha_=H(*a); hc_=H(*c); ya=min(bs-.2,(bs-4.0 if ha_ is None else ha_)-1.26); yc=min(bs-.2,(bs-4.0 if hc_ is None else hc_)-1.26)   # hors relief : jupe de 4 m sous le pied du mur (plus de batiment qui flotte)
        dx,dz=c[0]-a[0],c[1]-a[1]; out=(dz,0,-dx) if area>0 else (-dz,0,dx)
        A0,A1,C0,C1=gl(a[0],ya,a[1]),gl(a[0],top,a[1]),gl(c[0],yc,c[1]),gl(c[0],top,c[1])
        put(fm,A0,A1,C1,out); put(fm,A0,C1,C0,out)
        # rez-de-chaussee : soubassement en pierre, vitrines et porte
        ln_=math.hypot(dx,dz)
        if ln_>3.0:
            ux,uz=dx/ln_,dz/ln_; on=(out[0]/math.hypot(out[0],out[2]),0,out[2]/math.hypot(out[0],out[2])); ga=(bs if ha_ is None else ha_); gc=(bs if hc_ is None else hc_)
            def pt(t,dy,o):  # point a l'abscisse t (0..1), hauteur au-dessus du sol local, decalage o hors du mur
                g_=ga+(gc-ga)*t; return gl(a[0]+dx*t+on[0]*o,g_+dy,a[1]+dz*t+on[2]*o)
            def band(m,t0,t1,y0,y1,o):
                p00,p01,p10,p11=pt(t0,y0,o),pt(t0,y1,o),pt(t1,y0,o),pt(t1,y1,o); put(m,p00,p01,p11,on); put(m,p00,p11,p10,on)
            band('SO',0,1,-1.0,1.0,.07)
            if ln_>5.5 and abs(ga-gc)<0.4 and (hash((i,j))%3)!=0:
                m0=1.4/ln_; t0,t1=.18,.82; dd=((hash((i,j,1))%2)*.5+.25)
                tp=t0+(t1-t0)*dd; 
                band('VT',t0,tp-.55/ln_,.35,2.6,.09); band('VT',tp+.55/ln_,t1,.35,2.6,.09)
                band('PO',tp-.5/ln_,tp+.5/ln_,.0,2.3,.09)
    xs=[p[0] for p in r]; zs=[p[1] for p in r]
    w=min(max(xs)-min(xs),max(zs)-min(zs))
    rise=b['rise']
    _p=np.array(r)-[cx,cz]; _ev,_evec=np.linalg.eigh(np.cov(_p.T)); _pu=_p@_evec[:,1]; _pv=_p@_evec[:,0]; _fill=abs(area)/2/max((_pu.max()-_pu.min())*(_pv.max()-_pv.min()),1e-6)
    pitched = (rise is None and _fill>0.72 and b['h']<40) or (rise is not None and rise>0.6)
    # corniche en pierre : bandeau saillant au sommet des murs
    for j in range(len(r)):
        a_,c_=r[j],r[(j+1)%len(r)]; dx,dz=c_[0]-a_[0],c_[1]-a_[1]; ln=math.hypot(dx,dz)
        if ln<0.5: continue
        nx,nz=(dz/ln,-dx/ln) if area>0 else (-dz/ln,dx/ln); o=0.3; y0,y1=top-0.55,top+0.06
        P0=gl(a_[0],y0,a_[1]); P1=gl(c_[0],y0,c_[1]); Q0=gl(a_[0]+nx*o,y0,a_[1]+nz*o); Q1=gl(c_[0]+nx*o,y0,c_[1]+nz*o); R0=gl(a_[0]+nx*o,y1,a_[1]+nz*o); R1=gl(c_[0]+nx*o,y1,c_[1]+nz*o); S0=gl(a_[0],y1,a_[1]); S1=gl(c_[0],y1,c_[1])
        put('CO',Q0,R0,R1,(nx,0,nz)); put('CO',Q0,R1,Q1,(nx,0,nz))    # face
        put('CO',R0,S0,S1,(0,1,0)); put('CO',R0,S1,R1,(0,1,0))        # dessus
        put('CO',P0,Q0,Q1,(0,-1,0)); put('CO',P0,Q1,P1,(0,-1,0))      # dessous

    h2=(hash(str(i))%7)  # variation stable par batiment
    rm='R%d'%k if not (b['h']<12 and i%3==0) else 'RT'
    if pitched:
        if rise is None or rise<0.6: rise=min(max(w*(0.42 if w<20 else 0.22),1.8),5.5)
        pts=np.array(r)-[cx,cz]; cov=np.cov(pts.T); ev,evec=np.linalg.eigh(cov); u=evec[:,1]; v=evec[:,0]
        inner=[]
        for p in pts:
            aa,bb=p@u,p@v; q=u*aa*0.94+v*bb*0.06; inner.append((cx+q[0],cz+q[1]))
        for j in range(len(r)):
            a,c=r[j],r[(j+1)%len(r)]; ia,ic=inner[j],inner[(j+1)%len(r)]
            dx,dz=c[0]-a[0],c[1]-a[1]; out=(dz,.8,-dx) if area>0 else (-dz,.8,dx)
            A0,C0=gl(a[0],top,a[1]),gl(c[0],top,c[1]); A1,C1=gl(ia[0],top+rise,ia[1]),gl(ic[0],top+rise,ic[1])
            put(rm,A0,C0,C1,out); put(rm,A0,C1,A1,out)
        for t in earclip(inner):
            put(rm,*[gl(inner[q][0],top+rise,inner[q][1]) for q in t],(0,1,0))
    else:
        for t in earclip(r):
            put(rm,*[gl(r[q][0],top+.02,r[q][1]) for q in t],(0,1,0))
import glob,os
for f in glob.glob('../LesQuais-PC/SourceAssets/SecteurTemoin/BatiReel*.glb'): os.remove(f)
for (cx,cz),P in sorted(PC.items()):
    prims=[(m,np.array(V,np.float32),np.array(T,np.uint32)) for m,(V,T) in sorted(P.items())]
    write_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/BatiReel_%d_%d.glb'%(cx+9,cz+9),prims)
print('batiments',n_in,'blocs',len(PC))
