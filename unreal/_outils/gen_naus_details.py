"""Details reels de l'entree de Nausicaa -> SourceAssets/SecteurTemoin/NausDetails.glb
Sources (boulogne-quais/src) : aquarium.js (grande facade A->B, emblem, facettes, vitrage du hall),
parvis-nausicaa.js (parvis X=95.7 Z=-133.15 yaw 1.195, haut 15.04, portes).
Repere : proto (x, altitude, z) -> glTF (x-68, alt, z+113) m ; UE.X=100gx, UE.Y=100gz, UE.Z=100gy.
Slots : disque_bleu, pierre_facettes, meneaux_blancs, dallage_parvis, dallage_bandes (bandes pales du dallage)."""
import math,sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glbw import write_glb2
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','LesQuais-PC','SourceAssets','SecteurTemoin','NausDetails.glb')
gl=lambda x,y,z:(x-68.0,y,z+113.0)

SL={k:([],[],[],[]) for k in('disque_bleu','pierre_facettes','meneaux_blancs','dallage_parvis','dallage_bandes')}  # P,N,UV,I
CNT={k:0 for k in SL}
def tri(slot,a,b,c,want,uv=((0,0),(1,0),(0,1))):
    a,b,c=map(np.array,(a,b,c)); n=np.cross(b-a,c-a)
    if np.dot(n,want)<0: b,c=c,b; uv=(uv[0],uv[2],uv[1]); n=-n
    l=np.linalg.norm(n)
    if l<1e-9: return
    P,N,U,I=SL[slot]; k=len(P)
    P+=[a,b,c]; N+=[n/l]*3; U+=list(uv); I.append((k,k+1,k+2)); CNT[slot]+=1
def quad(slot,a,b,c,d,want,uv=None):
    uv=uv or ((0,0),(1,0),(1,1),(0,1))
    tri(slot,a,b,c,want,(uv[0],uv[1],uv[2])); tri(slot,a,c,d,want,(uv[0],uv[2],uv[3]))
def bar(slot,p,q,w,d,out):
    """barre fine p->q (m, glTF), section w (lateral) x d (profondeur dans 'out')."""
    p,q,out=np.array(p),np.array(q),np.array(out)
    t=(q-p); t/=np.linalg.norm(t); s=np.cross(t,out); s/=np.linalg.norm(s); o=np.cross(s,t)
    C=[p+s*w/2+o*d/2,p-s*w/2+o*d/2,p-s*w/2-o*d/2,p+s*w/2-o*d/2]; D=[c+(q-p) for c in C]
    for i in range(4):
        j=(i+1)%4; quad(slot,C[i],C[j],D[j],D[i],(C[i]+C[j])/2-p)
    quad(slot,D[0],D[1],D[2],D[3],t); quad(slot,C[0],C[1],C[2],C[3],-t)

# ---- grande facade (aquarium.js) : repere A->B, place([u,y,v])
A=(103.7,-178.2); B=(129.0,-137.9); span=math.hypot(B[0]-A[0],B[1]-A[1]); ux,uz=(B[0]-A[0])/span,(B[1]-A[1])/span
OUTF=np.array([uz,0,-ux])  # normale sortante de la facade, proto (x,y,z)
def pl(u,y,v=0.0):
    n=v+2.16; return gl(A[0]+u*ux+n*uz,y,A[1]+u*uz-n*ux)
OUTG=OUTF  # gl() n'est qu'une translation
# 1. disque bleu : emblem du JS (badge 5.15 m en [8.7,13.8,.27]) ; fond bleu #30678a, pose a v=.32 (1 cm devant le badge)
R=5.15/2; cen=np.array(pl(8.7,13.8,.32)); ax1=np.array([ux,0,uz]); ax2=np.array([0,1,0]); NS=64
for i in range(NS):
    a0,a1=2*math.pi*i/NS,2*math.pi*(i+1)/NS
    f=lambda a:cen+R*(math.cos(a)*ax1+math.sin(a)*ax2)
    uvf=lambda a:(.5+.5*math.cos(a),.5+.5*math.sin(a))
    tri('disque_bleu',cen,f(a0),f(a1),OUTG,((.5,.5),uvf(a0),uvf(a1)))
# 2. pierre a facettes : couches 'facet' exterieures du JS (les couches v<0 sont dans l'emprise = cachees : ignorees)
def ptri(u,y,v,a,b,c,want=OUTG): tri('pierre_facettes',pl(*a),pl(*b),pl(*c),want,((a[0]/4,a[1]/4),(b[0]/4,b[1]/4),(c[0]/4,c[1]/4)))
P0,P1,P2,P3,P4=(.15,2.8,.18),(20.6,2.8,.18),(23.1,12.95,.18),(11.3,8.3,.55),(5.4,5.8,.5)
for t in ((P0,P1,P2),(P0,P2,P3),(P0,P3,P4)): ptri(0,0,0,*t)          # voile gauche facette
cx=0.0
for a,b in ((21,34),(34,47.3)):  # sous-face du linteau du hall (facet), y-.7 de profile(u), face vers le bas
    prof=lambda u:(12.1+(15.35-12.1)*(u-21)/13) if u<34 else (15.35+(11.9-15.35)*(u-34)/13.3)
    ya,yb=prof(a)-.7,prof(b)-.7; vA=.14-.075*prof(a)+1.04; vB=.14-.075*prof(b)+1.04
    quad('pierre_facettes',pl(a,ya,1.52),pl(b,yb,1.52),pl(b,yb,vB),pl(a,ya,vA),(0,-1,0))
for u in (28.1,39.33):          # deux piles facettees .6x.6 de l'auvent d'entree (y .22->3.58, v 2.88)
    bar('pierre_facettes',pl(u,.22,2.88),pl(u,3.58,2.88),.6,.6,OUTG)
# 3a. meneaux blancs : travees du hall vitre (12 travees x 2.13 m depuis u=21.1), reperes = JS (V(y)=.14-.075y+1.04)
prof=lambda u:(12.1+(15.35-12.1)*(u-21)/13) if u<34 else (15.35+(11.9-15.35)*(u-34)/13.3)
V=lambda y:.14-.075*y+1.04
nh=0
for i in range(13):
    u=21.1+i*2.13; y1=min(prof(u),prof(21.1+11*2.13+2.13))
    bar('meneaux_blancs',pl(u,2.3,V(2.3)+.09),pl(u,prof(u),V(prof(u))+.09),.06,.08,OUTG); nh+=1
# 3b. meneaux des 5 portes du parvis (parvis-nausicaa.js : door(), 3 montants par porte, w=2.21, pas 2.31, h=3.4)
X,Z,YAW,TOP=95.7,-133.15,1.195,15.04; S,C=math.sin(YAW),math.cos(YAW)
ps=lambda u,s:(X+C*u+S*s,Z-S*u+C*s)
OUTP=np.array([S,0,C]); nd=0
for i in range(5):
    uc=(i-2)*2.31
    for a in (-.5,0,.5):
        x,z=ps(uc+a*2.21,.28+.15)
        bar('meneaux_blancs',gl(x,TOP,z),gl(x,TOP+3.5,z),.067,.09,OUTP); nd+=1
# 4. dallage du palier haut : s .35..9 (LIP), |u|<half(s)-.17, y=TOP (+3 cm), bandes de 1.5 m (slabStrip), joints pales
half=lambda s:6.45+max(0,s)*.28; LIP=9.0; Y=TOP+.03
cuts=[.35,1.5,3.0,4.5,6.0,7.5,9.0]
for a,b in zip(cuts,cuts[1:]):
    ca=[gl(*(lambda x,z:(x,Y,z))(*ps(u,s))) for u,s in ((-half(a)+.17,a),(half(a)-.17,a),(half(b)-.17,b),(-half(b)+.17,b))]
    quad('dallage_parvis',*ca,(0,1,0),((-half(a)/1.5,a/1.5),(half(a)/1.5,a/1.5),(half(b)/1.5,b/1.5),(-half(b)/1.5,b/1.5)))
for s in cuts[1:-1]:   # joints pales transversaux de .12 m
    h=half(s)-.17; a=[gl(*(lambda x,z:(x,Y+.012,z))(*ps(u,ss))) for u,ss in ((-h,s-.06),(h,s-.06),(h,s+.06),(-h,s+.06))]
    quad('dallage_bandes',*a,(0,1,0))
# bande pale au nez du palier (s=LIP-.1 -> LIP), comme 'nose' du JS
h=half(LIP)-.17; quad('dallage_bandes',*[gl(*(lambda x,z:(x,Y+.012,z))(*ps(u,s))) for u,s in ((-h,LIP-.14),(h,LIP-.14),(h,LIP),(-h,LIP))],(0,1,0))

prims=[(k,np.array(P),np.array(N),np.array(U),np.array(I)) for k,(P,N,U,I) in SL.items() if P]
assert len(prims)==5 and all(np.isfinite(p[1]).all() for p in prims),'slot vide ou NaN'
os.makedirs(os.path.dirname(OUT),exist_ok=True); write_glb2(OUT,prims)
allp=np.vstack([p[1] for p in prims]); lo,hi=allp.min(0),allp.max(0)
print('NausDetails.glb',os.path.getsize(OUT),'octets')
print('triangles par slot',CNT); print('meneaux hall',nh,'meneaux portes',nd)
print('disque centre glTF',np.round(cen,2),'-> UE cm',np.round(100*np.array([cen[0],cen[2],cen[1]]),0),'rayon',R)
print('emprise glTF min',np.round(lo,1),'max',np.round(hi,1))
