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
B=np.array([-11.0,-194.3])
best=[]
for i in range(n):
    a=np.array(SV[i][:2]);b=np.array(SV[(i+1)%n][:2]);ab=b-a;t=max(0,min(1,((B-a)@ab)/(ab@ab)));q=a+ab*t
    best.append((np.linalg.norm(B-q),i,a.round(1),b.round(1),round(SV[i][2],1)))
best.sort(key=lambda r:r[0])
for r in best[:6]: print(r)
print('n',n,'TOPd0',D0,'sz',[ (round(x,1),round(z,1)) for x,z,_ in SV][:3])
