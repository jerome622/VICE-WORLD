# Nausicaa reconstruit proprement : toiture LiDAR reelle + murs fermes sur contour simplifie + entree (facade vitree, auvent, poteaux, bandeau) + escalier + parvis plat
import json,math,sys,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb2
from gen_bati_lib import earclip
S_='../boulogne-quais/src/'
d=json.load(open(S_+'toits-nausicaa-lidar.json')); P=np.array(d['pos']).reshape(-1,3); LOOP=d['edges'][0]
rl=json.load(open(S_+'relief-ign.json')); NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=np.array(rl['altitudeCm'],np.float32).reshape(NZ,NX)/100.
def G(x,z):
    fx=(x-ox)/sp; fz=(z-oz)/sp; i=int(fx); j=int(fz); u=fx-i; v=fz-j
    return float(A[j,i]*(1-u)*(1-v)+A[j,i+1]*u*(1-v)+A[j+1,i]*(1-u)*v+A[j+1,i+1]*u*v)
D0=np.array([95.7,-133.15]); Yw=1.195; O=np.array([math.sin(Yw),math.cos(Yw)]); R=np.array([math.cos(Yw),-math.sin(Yw)]); TOP=15.04
loc=lambda s,u:D0+O*s+R*u
gl=lambda x,y,z:(x-68.0,y,z+113.0)
M={}
def put(mat,a,b,c,want):
    n=np.cross(np.subtract(b,a),np.subtract(c,a))
    if np.dot(n,want)<0: b,c=c,b
    V,T=M.setdefault(mat,([],[])); k=len(V); V+=[a,b,c]; T.append((k,k+1,k+2))
def quad(mat,a,b,c,d_,want): put(mat,a,b,c,want); put(mat,a,c,d_,want)
def prism(mat,poly,z0,z1,top=True,bottom=False):   # polygone (x,z) -> prisme vertical ferme
    ar=sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly)))
    for i in range(len(poly)):
        a,b=poly[i],poly[(i+1)%len(poly)]; dx,dz=b[0]-a[0],b[1]-a[1]; out=(dz,0,-dx) if ar>0 else (-dz,0,dx)
        quad(mat,gl(a[0],z0,a[1]),gl(a[0],z1,a[1]),gl(b[0],z1,b[1]),gl(b[0],z0,b[1]),out)
    for t in earclip(poly):
        if top: put(mat,*[gl(poly[q][0],z1,poly[q][1]) for q in t],(0,1,0))
        if bottom: put(mat,*[gl(poly[q][0],z0,poly[q][1]) for q in t],(0,-1,0))
def lbox(mat,s0,s1,u0,u1,z0,z1,top=True):
    prism(mat,[tuple(loc(s0,u0)),tuple(loc(s1,u0)),tuple(loc(s1,u1)),tuple(loc(s0,u1))],z0,z1,top)
# ---- toiture LiDAR reelle (blanche + ancienne), sans l'ancien auvent
for key,mat in (('white','toit_blanc'),('old','toit_ardoise')):
    I=np.array(d[key]).reshape(-1,3)
    for t in I:
        a,b,c=[P[i] for i in t]; n=np.cross(b-a,c-a)
        if abs(n[1])>0.2*np.linalg.norm(n)+1e-9: want=(0,1,0)
        else: want=n
        put(mat,gl(*a),gl(*b),gl(*c),want if abs(n[1])>0.2*np.linalg.norm(n) else (n[0],n[1],n[2]))
# ---- contour simplifie
pts=[(P[i][0],P[i][2],P[i][1]) for i in LOOP]
def rdp(p,e):
    if len(p)<3: return p
    a=np.array(p[0][:2]); b=np.array(p[-1][:2]); ab=b-a; n=np.hypot(*ab)+1e-9; dm=0; im=0
    for i in range(1,len(p)-1):
        v=np.array(p[i][:2])-a; dd=abs(ab[0]*v[1]-ab[1]*v[0])/n
        if dd>dm: dm,im=dd,i
    return rdp(p[:im+1],e)[:-1]+rdp(p[im:],e) if dm>e else [p[0],p[-1]]
k0=max(range(len(pts)),key=lambda i:math.hypot(pts[i][0]-pts[0][0],pts[i][1]-pts[0][1]))
SO=rdp(pts[:k0+1],1.0)[:-1]+rdp(pts[k0:]+[pts[0]],1.0)[:-1]
def hloc(x,z):   # hauteur de toit lissee (mediane des points du contour a moins de 3.5 m)
    h=[p[2] for p in pts if math.hypot(p[0]-x,p[1]-z)<3.5]; return float(np.median(h)) if h else 20.0
SV=[(x,z,hloc(x,z)) for x,z,_ in SO]; n=len(SV)
area=sum(SV[i][0]*SV[(i+1)%n][1]-SV[(i+1)%n][0]*SV[i][1] for i in range(n))
# segment de la facade vitree : celui dont le milieu est a s ~ -20 de D0
def su(p): q=np.array(p[:2])-D0; return (q@O,q@R)
glassseg=min(range(n),key=lambda i:abs(su(((SV[i][0]+SV[(i+1)%n][0])/2,(SV[i][1]+SV[(i+1)%n][1])/2))[0]+20)+abs(su(((SV[i][0]+SV[(i+1)%n][0])/2,(SV[i][1]+SV[(i+1)%n][1])/2))[1]+1))
for i in range(n):
    a,b=SV[i],SV[(i+1)%n]; L=math.hypot(b[0]-a[0],b[1]-a[1])
    if L<0.3: continue
    dx,dz=b[0]-a[0],b[1]-a[1]; out=(dz,0,-dx) if area>0 else (-dz,0,dx); isg=(i==glassseg)
    m=max(1,math.ceil(L/4.0)); mat='vitrage' if isg else 'mur_pierre'
    for j in range(m):
        t0,t1=j/m,(j+1)/m; x0,z0=a[0]+dx*t0,a[1]+dz*t0; x1,z1=a[0]+dx*t1,a[1]+dz*t1
        th0=a[2]+(b[2]-a[2])*t0+0.15; th1=a[2]+(b[2]-a[2])*t1+0.15
        bot0=(TOP-0.1) if isg else G(x0,z0)-1.0; bot1=(TOP-0.1) if isg else G(x1,z1)-1.0
        quad(mat,gl(x0,bot0,z0),gl(x0,th0,z0),gl(x1,th1,z1),gl(x1,bot1,z1),out)
    if not isg and L>7:   # bande vitree continue en retrait leger
        fl=G((a[0]+b[0])/2,(a[1]+b[1])/2)+3.0; hh=min(a[2],b[2])-0.6
        if hh-fl>2.2:
            h0=fl; h1=min(fl+2.4,hh); e=0.04; nx,nz=out[0],out[2]; nl=math.hypot(nx,nz); nx,nz=nx/nl*e,nz/nl*e
            p0=(a[0]+dx*1.2/L+nx,a[1]+dz*1.2/L+nz); p1=(b[0]-dx*1.2/L+nx,b[1]-dz*1.2/L+nz)
            quad('vitrage',gl(p0[0],h0,p0[1]),gl(p0[0],h1,p0[1]),gl(p1[0],h1,p1[1]),gl(p1[0],h0,p1[1]),out)
# ---- entree : chaines gauche/droite de l'entonnoir (coordonnees s,u)
def chain(i0,i1):
    return [su(SV[i % n]) for i in range(i0,i1+1)]
gi=glassseg   # facade vitree = segment gi -> gi+1
Lc=[su(SV[(gi-k)%n]) for k in range(0,3)][::-1]     # sommets avant la facade (cote gauche en entrant)
Rc=[su(SV[(gi+1+k)%n]) for k in range(0,3)]
def u_at(ch,s):
    ch=sorted(ch); 
    for (s0,u0),(s1,u1) in zip(ch,ch[1:]):
        if s0<=s<=s1: return u0+(u1-u0)*(s-s0)/max(s1-s0,1e-6)
    return ch[0][1] if s<ch[0][0] else ch[-1][1]
# chaines triees par s croissant
Lch=sorted(Lc); Rch=sorted(Rc)
def ulr(s):
    a=u_at(Lch,s); b=u_at(Rch,s); return (min(a,b),max(a,b))
sb0=min(su(SV[gi])[0],su(SV[(gi+1)%n])[0])
# sol du porche (dalle) de la facade jusqu'a s=0
prs=[(sb0,)+ulr(sb0)]; poly=[]
steps=6; ss=[sb0+(0-sb0)*k/steps for k in range(steps+1)]
poly=[tuple(loc(s,ulr(s)[0]+0.05)) for s in ss]+[tuple(loc(s,ulr(s)[1]-0.05)) for s in ss[::-1]]
prism('dalle_parvis',poly,TOP-1.5,TOP,True)
# interieur sombre derriere la vitre (plus d'herbe visible dans le hall)
ia=su(SV[gi]); ib=su(SV[(gi+1)%n])
uc0,uc1=min(ia[1],ib[1])-1.0,max(ia[1],ib[1])+1.0
prism('hall_sombre',[tuple(loc(sb0-0.1,uc0)),tuple(loc(sb0-0.1,uc1)),tuple(loc(sb0-12,uc1)),tuple(loc(sb0-12,uc0))],TOP-0.05,TOP+6.5,True)
# auvent propre : dalle horizontale + bandeau frontal (porte l'enseigne a Top+4.15), poteaux alignes a l'avant
FR=0.65; ZB=TOP+3.36; ZT=TOP+4.96
ca=ulr(sb0+0.2); cf=ulr(FR)
sc=max(sb0+0.05,FR-7.0)   # auvent court (7 m) : plus de grande lame grise qui flotte
canopy=[tuple(loc(sc,ulr(sc)[0]+0.1)),tuple(loc(FR,cf[0]+0.1)),tuple(loc(FR,cf[1]-0.1)),tuple(loc(sc,ulr(sc)[1]-0.1))]
prism('auvent',canopy,ZB,ZT,True,True)
ucs=[cf[0]+0.5,cf[1]-0.5]  # 2 poteaux d'angle seulement : rien devant la porte ni le logo
for uu in ucs: lbox('cadre',FR-0.55,FR-0.15,uu-0.2,uu+0.2,TOP,ZB,True)
# escalier : marches pleines entre les flancs du batiment, de s=0 (TOP) a s=27
SF=27.0; ZP=10.45; N=36; tread=SF/N; rise=(TOP-ZP)/N
for k in range(N):
    s0,s1=k*tread,(k+1)*tread; zt=TOP-(k+1)*rise+rise*0   # dessus de la marche
    l,r=ulr((s0+s1)/2); lbox('marche',s0,s1,l+0.05,r-0.05,ZP-1.5,zt+0.0,True)
# rambardes aux deux bords de l'escalier (poteaux tous les 4 pas + main courante)
for sd,sg in (('L',0),('R',1)):
    for k in range(N):
        s0,s1=k*tread,(k+1)*tread; l,r=ulr((s0+s1)/2); uu=(l+0.5) if sg==0 else (r-0.5); zt=TOP-(k+1)*rise
        lbox('rambarde',s0,s1,uu-0.03,uu+0.03,zt+0.93,zt+0.99,True)
        if k%4==0: lbox('rambarde',s0+0.1,s0+0.16,uu-0.03,uu+0.03,zt,zt+0.99,True)
# parvis mineral plat
lbox('dalle_parvis',SF,SF+60,-75,75,ZP-1.5,ZP+0.02,True)
D='../LesQuais-PC/SourceAssets/SecteurTemoin/'
def smooth_roof():
    """Lissage laplacien du toit blanc (sommets soudes au cm) ; contour et jonction blanc/ardoise restent fixes ; acrotere beton sur la jonction."""
    W={}; U=[]; slots={}
    def vid(p):
        k=tuple(int(round(c*100)) for c in p)
        if k not in W: W[k]=len(U); U.append(list(p))
        return W[k]
    TR=[]  # (slot, a,b,c)
    for m in ('toit_blanc','toit_ardoise'):
        V,T=M[m]
        for t in T: TR.append((m,)+tuple(vid(V[q]) for q in t))
    ed={}
    for m,a,b,c in TR:
        for e in ((a,b),(b,c),(c,a)): ed.setdefault(tuple(sorted(e)),[]).append(m)
    fixed=set(); inter=[]
    for e,ms in ed.items():
        if len(ms)==1 or len(set(ms))>1:
            fixed.update(e)
            if len(ms)>1 and len(set(ms))>1: inter.append(e)
    nb={}
    for e,ms in ed.items():
        if 'toit_ardoise' in ms: continue
        nb.setdefault(e[0],set()).add(e[1]); nb.setdefault(e[1],set()).add(e[0])
    Ua=np.array(U,np.float64)
    for _ in range(12):
        Un=Ua.copy()
        for v,ns in nb.items():
            if v in fixed: continue
            Un[v]=Ua[v]*0.4+0.6*Ua[list(ns)].mean(0)
        Ua=Un
    for m in ('toit_blanc','toit_ardoise'):
        V=[];T=[]
        for mm,a,b,c in TR:
            if mm!=m: continue
            k=len(V); V+=[tuple(Ua[a]),tuple(Ua[b]),tuple(Ua[c])]; T.append((k,k+1,k+2))
        M[m]=(V,T)
    H=0.8; hw=0.18; nacr=0
    for a,b in inter:
        pa,pb=Ua[a],Ua[b]; dx,dz=pb[0]-pa[0],pb[2]-pa[2]; l=math.hypot(dx,dz)
        if l<0.3: continue
        nx,nz=-dz/l*hw,dx/l*hw; up=np.array([0,H,0])
        A1=pa+[nx,0,nz]; B1=pb+[nx,0,nz]; A2=pa-[nx,0,nz]; B2=pb-[nx,0,nz]
        quad('mur_pierre',A1,B1,B1+up,A1+up,(nx,0,nz))
        quad('mur_pierre',B2,A2,A2+up,B2+up,(-nx,0,-nz))
        quad('mur_pierre',A1+up,B1+up,B2+up,A2+up,(0,1,0)); nacr+=1
    print('roof smooth: verts',len(U),'fixes',len(fixed),'acrotere',nacr)
# morceaux de toit detaches (composantes connexes minuscules) : supprimes (triangle gris qui flotte)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
for _m in ('toit_blanc','toit_ardoise'):
    if _m not in M: continue
    _V,_T=M[_m]; _P=np.array(_V,np.float64); _key=np.round(_P*100).astype(np.int64); _,_inv=np.unique(_key,axis=0,return_inverse=True); _inv=_inv.reshape(-1)
    _t=np.array(_T); a=_inv[_t[:,0]]; b=_inv[_t[:,1]]; c=_inv[_t[:,2]]; n_=_inv.max()+1
    g=coo_matrix((np.ones(3*len(_t)),(np.r_[a,b,c],np.r_[b,c,a])),shape=(n_,n_)); nc,lab=connected_components(g,directed=False)
    cnt=np.bincount(lab[a],minlength=nc); keep=cnt[lab[a]]>=0.10*cnt.max()
    print('composantes',_m,sorted(cnt.tolist(),reverse=True)[:8],'supprimes',int((~keep).sum()))
    M[_m]=(_V,[tuple(x) for x in _t[keep]])
# pics LiDAR (antennes/grues) : le toit blanc est plafonne au 99e percentile pour supprimer la pointe grise qui flotte
for _m in ('toit_blanc',):
    if _m in M:
        _v=np.array(M[_m][0],np.float64); _cap=np.percentile(_v[:,1],88); print('toit blanc y p50/p97/max',np.percentile(_v[:,1],50).round(2),_cap.round(2),_v[:,1].max().round(2))
        _v[:,1]=np.minimum(_v[:,1],_cap); M[_m]=([tuple(q) for q in _v],M[_m][1])
smooth_roof()
def build(m,V,T):
    P=np.array(V,np.float32); N=np.zeros_like(P); UV=np.zeros((len(P),2),np.float32)
    tri=P.reshape(-1,3,3); fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]); ln=np.linalg.norm(fn,axis=1,keepdims=True); fu=fn/np.maximum(ln,1e-9)
    N=np.repeat(fu,3,axis=0)
    if m.startswith('toit'):   # normales lisses : sommets soudes au cm, moyenne ponderee par l'aire
        key=np.round(P*100).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1)
        acc=np.zeros((inv.max()+1,3)); np.add.at(acc,inv,np.repeat(fn,3,axis=0)); acc/=np.maximum(np.linalg.norm(acc,axis=1,keepdims=True),1e-9); N=acc[inv].astype(np.float32)
    a=np.abs(np.repeat(fu,3,axis=0)); ax=a.argmax(1)
    UV[ax==1]=P[ax==1][:,[0,2]]; UV[ax==0]=P[ax==0][:,[2,1]]; UV[ax==2]=P[ax==2][:,[0,1]]
    if m=='toit_blanc': UV*=8.0   # tiling x8 demande (efface le quadrillage)
    return (m,P,N,UV,np.array(T,np.uint32))
# toit ardoise : le relief LiDAR (bloc arriere-droit froisse) est aplati vers la mediane locale (12 m), sauf pres du toit blanc (raccord)
from scipy.spatial import cKDTree
if 'toit_ardoise' in M and 'toit_blanc' in M:
    VS=np.array(M['toit_ardoise'][0],np.float64); VW=np.array(M['toit_blanc'][0],np.float64)
    ts=cKDTree(VS[:,[0,2]]); tw=cKDTree(VW[:,[0,2]]); dw,_=tw.query(VS[:,[0,2]])
    med=np.array([np.median(VS[ix,1]) for ix in ts.query_ball_point(VS[:,[0,2]],12.0)])
    wgt=np.clip((dw-1.0)/10.0,0,1)**1.5*0.9
    VS[:,1]=VS[:,1]+(med-VS[:,1])*wgt
    M['toit_ardoise']=([tuple(v) for v in VS],M['toit_ardoise'][1]); print('ardoise aplatie, ecart max',float(np.abs((med-np.array(M['toit_ardoise'][0])[:,1])).max()))
# pans de toit quasi verticaux (>60 deg) : ce sont des murs, pas des toits -> pierre (evite le "mur noir raye")
for _m in ('toit_ardoise','toit_blanc'):
    if _m not in M: continue
    V,T=M[_m]; keep=[]; mv,mt=M.setdefault('mur_pierre',([],[])); nm=0
    for t in T:
        a,b,c=[np.array(V[i]) for i in t]; n=np.cross(b-a,c-a); ln=np.linalg.norm(n)
        if ln>1e-9 and abs(n[1])/ln<0.5:
            k0=len(mv); mv+= [tuple(a),tuple(b),tuple(c)]; mt.append((k0,k0+1,k0+2)); nm+=1
        else: keep.append(t)
    M[_m]=(V,keep); print('pans verticaux -> pierre',_m,nm)
# pointes au-dessus de 25 m (fragments LiDAR flottants) : triangles de pierre supprimes, ardoise plafonnee
_V,_T=M['mur_pierre']; _P=np.array(_V); _keep=[t for t in _T if _P[list(t)][:,1].max()<=25.3]; print('pointes pierre supprimees',len(_T)-len(_keep)); M['mur_pierre']=(_V,_keep)
_V,_T=M['toit_ardoise']; _P=np.array(_V); _P[:,1]=np.minimum(_P[:,1],22.0); M["toit_ardoise"]=([tuple(q) for q in _P],_T)
for _m,(_V,_T) in M.items():
    _P=np.array(_V); 
    if len(_P) and _P[:,1].max()>24.8:
        _h=_P[_P[:,1]>24.8]; print('HAUT',_m,len(_h),_P[:,1].max().round(2),'x',_h[:,0].min().round(1),_h[:,0].max().round(1),'z',_h[:,2].min().round(1),_h[:,2].max().round(1))
# jupes : tout bord libre de toit descend jusqu'au sol en pierre -> volume ferme (plus de pans de toit qui flottent)
_ed={}
for _m in ('toit_blanc','toit_ardoise'):
    _V,_T=M[_m]
    for t in _T:
        for e in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
            kk=tuple(sorted((tuple(np.round(np.array(_V[e[0]])*100).astype(int)),tuple(np.round(np.array(_V[e[1]])*100).astype(int)))))
            _ed.setdefault(kk,[]).append((_m,_V[e[0]],_V[e[1]]))
_ns=0
for kk,l in _ed.items():
    if len(l)!=1: continue
    _mm,a,b=l[0]
    if _mm!='toit_blanc' or min(a[1],b[1])<12.0: continue
    ga=G(a[0]+68,a[2]-113)-0.3; gb=G(b[0]+68,b[2]-113)-0.3
    if min(a[1],b[1])-max(ga,gb)<0.5: continue
    A_=np.array(a);B_=np.array(b);a0=np.array([a[0],ga,a[2]]);b0=np.array([b[0],gb,b[2]])
    quad('mur_pierre',A_,B_,b0,a0,(0,0,1)); quad('mur_pierre',A_,a0,b0,B_,(0,0,1)); _ns+=1
print('jupes',_ns)
write_glb2(D+'NausNew.glb',[build(m,V,T) for m,(V,T) in sorted(M.items())])
print('tris',{m:len(T) for m,(V,T) in M.items()},'segment vitre',glassseg,'sommets contour',n,'sb0',round(sb0,1))
