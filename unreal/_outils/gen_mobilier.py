# Mobilier urbain reel hors Landscape : passages pietons, bancs, abris-bus, poubelles, arbres, places de parking.
# Source unique : details-carte.json (+ carte.json pour l'orientation des rues, relief-ign.json pour le sol).
import json,math,sys,glob,os,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb
S='../boulogne-quais/src/'; J=lambda f:json.load(open(S+f,encoding='utf-8'))
dc,carte,rl=J('details-carte.json'),J('carte.json'),J('relief-ign.json')
NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=np.array(rl['altitudeCm'],np.float32).reshape(NZ,NX)/100.
def H(x,z):
    fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-1 or fz>=NZ-1: return None
    i=int(fx); j=int(fz); u=fx-i; v=fz-j
    return float(A[j,i]*(1-u)*(1-v)+A[j,i+1]*u*(1-v)+A[j+1,i]*(1-u)*v+A[j+1,i+1]*u*v)
def inside(x,z): return -185<=x<=319 and -364.5<=z<=139.5   # deja gere par le code C++
SEG=[(p[i],p[i+1]) for r in carte['roads'] if r[0] not in('steps','path','footway') for p in [r[3]] for i in range(len(p)-1)]
def road_dir(x,z):
    best=(1e18,(1.,0.))
    for (x1,z1),(x2,z2) in SEG:
        dx,dz=x2-x1,z2-z1; L=dx*dx+dz*dz
        if not L: continue
        t=max(0,min(1,((x-x1)*dx+(z-z1)*dz)/L)); d=math.hypot(x-x1-t*dx,z-z1-t*dz)
        if d<best[0]: best=(d,(dx/math.sqrt(L),dz/math.sqrt(L)))
    return best[1]
PC={}; CELL=None
def gl(x,y,z): return (x-68.0,y,z+113.0)
def emit(mat,V,T):
    P=PC.setdefault(CELL,{}).setdefault(mat,([],[])); k=len(P[0]); P[0].extend(V); P[1].extend((a+k,b+k,c+k) for a,b,c in T)
BT=[(0,1,3),(0,3,2),(4,6,7),(4,7,5),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)]
def obox(mat,cx,cz,y0,u,sx,sy,sz):
    """boite orientee : u=(ux,uz) axe local X, sx/sz largeur le long de u / perpendiculaire, sy hauteur depuis y0"""
    v=(-u[1],u[0]); V=[]
    for i in(-1,1):
        for j in(0,1):
            for k in(-1,1):
                a=i*sx/2; b=k*sz/2
                V.append(gl(cx+u[0]*a+v[0]*b,y0+j*sy,cz+u[1]*a+v[1]*b))
    emit(mat,V,BT)
def ground_for(x,z): h=H(x,z); return h
def flat(mat,cx,cz,u,sx,sz,lift=.04):
    """bande posee sur le sol, echantillonnee aux 4 coins"""
    v=(-u[1],u[0]); V=[]
    for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):
        x=cx+u[0]*a*sx/2+v[0]*b*sz/2; z=cz+u[1]*a*sx/2+v[1]*b*sz/2; h=H(x,z)
        V.append(gl(x,(h if h is not None else H(cx,cz) or 0)+lift,z))
    emit(mat,V,[(0,2,1),(0,3,2)])
def blob(mat,cx,cz,y0,r,hgt):   # feuillage : octaedre ecrase a 8 faces, assez pour des LOD lointains
    V=[gl(cx+r*math.cos(a*math.pi/3),y0+hgt*.35,cz+r*math.sin(a*math.pi/3)) for a in range(6)]+[gl(cx,y0,cz),gl(cx,y0+hgt,cz)]
    emit(mat,V,[(i,(i+1)%6,7) for i in range(6)]+[((i+1)%6,i,6) for i in range(6)])
cnt=dict(passage=0,banc=0,abri=0,poubelle=0,arbre=0,parking=0,ignore_dedans=0,ignore_sans_relief=0)
def start(x,z,k):
    global CELL
    if inside(x,z): cnt['ignore_dedans']+=1; return False
    if H(x,z) is None: cnt['ignore_sans_relief']+=1; return False
    CELL=(int(x//100),int(z//100)); cnt[k]+=1; return True
for x,z,_y,w in dc['crossings']:      # 3e valeur = altitude prototype, 4e = largeur de la chaussee
    if not start(x,z,'passage'): continue
    u=road_dir(x,z); v=(-u[1],u[0]); n=int(w/1.0)
    for i in range(n):
        o=(i-(n-1)/2)*1.0; flat('blanc',x+v[0]*o,z+v[1]*o,u,3.0,.5)
for kind,x,z,_y in dc['furniture']:
    k={'bench':'banc','bus_stop':'abri','waste_basket':'poubelle'}[kind]
    if not start(x,z,k): continue
    u=road_dir(x,z); h=H(x,z)
    if kind=='bench':
        obox('bois',x,z,h+.42,u,1.7,.06,.45); obox('bois',x,z,h+.7,u,1.7,.4,.06)
        for s in(-.7,.7): obox('fonte',x+u[0]*s,z+u[1]*s,h,u,.08,.45,.4)
    elif kind=='bus_stop':
        obox('abri_metal',x,z,h+2.45,u,3.0,.1,1.4)
        for s in(-1.45,1.45): obox('abri_metal',x+u[0]*s,z+u[1]*s,h,u,.08,2.45,.08)
        obox('abri_verre',x,z,h+.3,u,2.9,1.9,.04)
    else:
        obox('fonte',x,z,h,u,.4,.9,.4)
for x,z,_y in []:  # arbres : poses par place_pcg.py (Platane reels), plus de blobs ici
  pass
for x,z,_y in dc['trees'][:0]:
    if not start(x,z,'arbre'): continue
    h=H(x,z); obox('tronc',x,z,h,(1.,0.),.3,2.5,.3); blob('feuillage',x,z,h+2.2,2.2,4.0)
for p in dc['parkings']:
    x,z,_y,c,s=p[:5]     # (c,s)=axe de la rangee ; separateur de places = trait perpendiculaire tous les ~2,5 m
    if not start(x,z,'parking'): continue
    u=(c,s); v=(-s,c); flat('blanc',x+u[0]*1.28,z+u[1]*1.28,v,5.0,.1,.03)
for f in glob.glob('../LesQuais-PC/SourceAssets/SecteurTemoin/Mobilier_*.glb'): os.remove(f)
for (cx,cz),P in sorted(PC.items()):
    write_glb('../LesQuais-PC/SourceAssets/SecteurTemoin/Mobilier_%d_%d.glb'%(cx+9,cz+9),
      [(m,np.array(V,np.float32),np.array(T,np.uint32)) for m,(V,T) in sorted(P.items())])
print(cnt,'blocs',len(PC))
