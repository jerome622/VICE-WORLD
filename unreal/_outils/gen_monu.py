# Monuments de la Haute-Ville : emprises, hauteurs et murs reels IGN BD TOPO, relief IGN RGE ALTI. Unites : metres, repere prototype (comme gen_haute).
import json,math,sys,glob,os,numpy as np
sys.path.insert(0,'.')
from glbw import write_glb
from gen_bati_lib import earclip
lon0,lat0=1.60103559,50.73006517; x0,z0=495.446,-118.468; k=111320.0; kx=k*math.cos(math.radians(lat0))
loc=lambda lo,la:(x0+(lo-lon0)*kx, z0-(la-lat0)*k)
rl=json.load(open('ign/relief_est.json')); NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=np.array(rl['altitudeCm'],np.float32).reshape(NZ,NX)/100.
def G(x,z):
    fx=(x-ox)/sp; fz=(z-oz)/sp; fx=min(max(fx,0),NX-1.001); fz=min(max(fz,0),NZ-1.001)
    i=int(fx); j=int(fz); u=fx-i; v=fz-j; ha,hb,hc,hd=A[j,i],A[j,i+1],A[j+1,i+1],A[j+1,i]
    return float(ha+(hb-ha)*u+(hc-hb)*v if u>=v else ha+(hc-hd)*u+(hd-ha)*v)
gl=lambda x,y,z:(x-68.0,y,z+113.0)
CLE={'basilique':'775241','chateau':'108967','beffroi':'104829'}
bat=json.load(open('ign/bat.json',encoding='utf-8')); F={}
for f in bat:
    p=f['properties']
    for n,c in CLE.items():
        if p['cleabs'].endswith(c):
            g=f['geometry']; poly=g['coordinates'][0] if g['type']=='MultiPolygon' else g['coordinates']
            r=[loc(q[0],q[1]) for q in poly[0]]
            if r[0]==r[-1]: r=r[:-1]
            F[n]=(r,p)
M=None
def new(): global M; M={}
def tri(mat,a,b,c,want=None,ctr=None):
    a,b,c=gl(*a),gl(*b),gl(*c); n=np.cross(np.subtract(b,a),np.subtract(c,a))
    if np.linalg.norm(n)<1e-9: return
    w=want if want is not None else np.subtract(a,gl(*ctr))
    if np.dot(n,w)<0: b,c=c,b
    V,T=M.setdefault(mat,([],[])); q=len(V); V+=[a,b,c]; T.append((q,q+1,q+2))
def quad(mat,a,b,c,d,**kw): tri(mat,a,b,c,**kw); tri(mat,a,c,d,**kw)
def cyl(mat,cx,cz,y0,y1,r,n=16,top=True,roof=None):
    ctr=(cx,(y0+y1)/2,cz)
    for i in range(n):
        a0,a1=2*math.pi*i/n,2*math.pi*(i+1)/n; p0=(cx+r*math.cos(a0),cz+r*math.sin(a0)); p1=(cx+r*math.cos(a1),cz+r*math.sin(a1))
        quad(mat,(p0[0],y0,p0[1]),(p1[0],y0,p1[1]),(p1[0],y1,p1[1]),(p0[0],y1,p0[1]),ctr=ctr)
        if top: tri(mat,(cx,y1,cz),(p0[0],y1,p0[1]),(p1[0],y1,p1[1]),want=(0,1,0))
def cone(mat,cx,cz,y0,y1,r,n=16):
    for i in range(n):
        a0,a1=2*math.pi*i/n,2*math.pi*(i+1)/n
        tri(mat,(cx+r*math.cos(a0),y0,cz+r*math.sin(a0)),(cx+r*math.cos(a1),y0,cz+r*math.sin(a1)),(cx,y1,cz),ctr=(cx,y0-1,cz))
def lathe(mat,cx,cz,prof,n=28):
    for (r0,y0),(r1,y1) in zip(prof,prof[1:]):
        for i in range(n):
            a0,a1=2*math.pi*i/n,2*math.pi*(i+1)/n; c0,s0,c1,s1=math.cos(a0),math.sin(a0),math.cos(a1),math.sin(a1)
            w=((y1-y0)*(c0+c1)/2,-(r1-r0),(y1-y0)*(s0+s1)/2)
            P=[(cx+r0*c0,y0,cz+r0*s0),(cx+r0*c1,y0,cz+r0*s1),(cx+r1*c1,y1,cz+r1*s1),(cx+r1*c0,y1,cz+r1*s0)]
            if r1<1e-6: tri(mat,P[0],P[1],P[2],want=w)
            else: quad(mat,*P,want=w)
def obox(mat,cx,cz,y0,y1,u,hl,hw):  # boite orientee : u=(ux,uz) axe long, demi-longueur hl, demi-largeur hw
    ux,uz=u; nx,nz=-uz,ux; c=[(cx+ux*hl*sl+nx*hw*sw,cz+uz*hl*sl+nz*hw*sw) for sl,sw in((-1,-1),(1,-1),(1,1),(-1,1))]
    ctr=(cx,(y0+y1)/2,cz)
    for i in range(4):
        a,b=c[i],c[(i+1)%4]; quad(mat,(a[0],y0,a[1]),(b[0],y0,b[1]),(b[0],y1,b[1]),(a[0],y1,a[1]),ctr=ctr)
    quad(mat,*[(p[0],y1,p[1]) for p in c],want=(0,1,0)); quad(mat,*[(p[0],y0,p[1]) for p in c],want=(0,-1,0))
def sarea(r): return sum(r[j][0]*r[(j+1)%len(r)][1]-r[(j+1)%len(r)][0]*r[j][1] for j in range(len(r)))
def walls(mat,r,gfun,top):  # murs verticaux d'une emprise (enterres 2 m)
    ar=sarea(r)
    for j in range(len(r)):
        a,b=r[j],r[(j+1)%len(r)]; dx,dz=b[0]-a[0],b[1]-a[1]; out=(dz,0,-dx) if ar>0 else (-dz,0,dx)
        quad(mat,(a[0],gfun(*a)-2,a[1]),(b[0],gfun(*b)-2,b[1]),(b[0],top,b[1]),(a[0],top,a[1]),want=out)
def hip(mat,r,y,rise,ctr,k=0.3):  # toit en croupe : l'emprise (etoilee) ramenee vers son centre
    ar=sarea(r); inner=[(ctr[0]+(p[0]-ctr[0])*k,ctr[1]+(p[1]-ctr[1])*k) for p in r]
    for j in range(len(r)):
        a,b=r[j],r[(j+1)%len(r)]; ia,ib=inner[j],inner[(j+1)%len(r)]; dx,dz=b[0]-a[0],b[1]-a[1]; out=(dz,.8,-dx) if ar>0 else (-dz,.8,dx)
        quad(mat,(a[0],y,a[1]),(b[0],y,b[1]),(ib[0],y+rise,ib[1]),(ia[0],y+rise,ia[1]),want=out)
    for t in earclip(inner): tri(mat,*[(inner[q][0],y+rise,inner[q][1]) for q in t],want=(0,1,0))
def offset(r,d):
    ar=sarea(r); s=1 if ar>0 else -1; out=[]
    for i in range(len(r)):
        p0,p,p1=r[i-1],r[i],r[(i+1)%len(r)]; n=[0,0]
        for a,b in((p0,p),(p,p1)):
            dx,dz=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dz) or 1; n[0]+=dz/l*s; n[1]+=-dx/l*s
        l=math.hypot(*n) or 1; n=(n[0]/l,n[1]/l); f=min(d/max(l/2,0.4),d*2.5); out.append((p[0]+n[0]*f,p[1]+n[1]*f))
    return out
def save(name):
    D='../LesQuais-PC/SourceAssets/SecteurTemoin/'
    write_glb(D+'Monu_%s.glb'%name,[(m,np.array(V,np.float32),np.array(T,np.uint32)) for m,(V,T) in sorted(M.items())])
    print(name,{m:len(T) for m,(V,T) in M.items()})
def cen(r): return (sum(p[0] for p in r)/len(r),sum(p[1] for p in r)/len(r))

# ---------------- Basilique Notre-Dame
new(); r,p=F['basilique']; c=cen(r); g0=min(G(*q) for q in r); EAVE=g0+p['hauteur']
walls('PI',r,G,EAVE); hip('AR',r,EAVE,7.0,c,0.3)
ev,evec=np.linalg.eigh(np.cov((np.array(r)-c).T)); u=evec[:,1]; pr=(np.array(r)-c)@u; L=pr.max()-pr.min()
nA=sum(1 for q in pr if q>pr.max()-0.12*L); nB=sum(1 for q in pr if q<pr.min()+0.12*L)
sg=1 if nA<=nB else -1; end=pr.max() if sg>0 else pr.min()   # extremite a peu de sommets = facade plate (l'abside en a beaucoup)
ux,uz=u[0]*sg,u[1]*sg; fx,fz=c[0]+ux*end*sg,c[1]+uz*end*sg   # centre de la facade
perp=(-uz,ux); wf=min(abs((np.array(r)-c)@np.array(perp)).max(),14)
# portique neoclassique : 6 colonnes + fronton
for i in range(6):
    t=(i-2.5)/2.5*(wf*.62); cx,cz=fx+ux*2.6+perp[0]*t,fz+uz*2.6+perp[1]*t; cyl('PI',cx,cz,g0,EAVE-3,0.85,12)
obox('PI',fx+ux*2.6,fz+uz*2.6,EAVE-3,EAVE-1.4,perp,wf*.62+1.2,2.0)
for i in range(2): # fronton triangulaire
    pass
a1=(fx+ux*2.6+perp[0]*(wf*.62+1.2),fz+uz*2.6+perp[1]*(wf*.62+1.2)); a2=(fx+ux*2.6-perp[0]*(wf*.62+1.2),fz+uz*2.6-perp[1]*(wf*.62+1.2)); ap=(fx+ux*2.6,fz+uz*2.6)
for s in(-2.0,2.0):
    tri('PI',(a1[0]+ux*s,EAVE-1.4,a1[1]+uz*s),(a2[0]+ux*s,EAVE-1.4,a2[1]+uz*s),(ap[0]+ux*s,EAVE+4.0,ap[1]+uz*s),want=(ux*s,0,uz*s))
quad('AR',(a1[0]+ux*2,EAVE-1.4,a1[1]+uz*2),(a1[0]-ux*2,EAVE-1.4,a1[1]-uz*2),(ap[0]-ux*2,EAVE+4,ap[1]-uz*2),(ap[0]+ux*2,EAVE+4,ap[1]+uz*2),want=(perp[0],1,perp[1]))
quad('AR',(a2[0]+ux*2,EAVE-1.4,a2[1]+uz*2),(a2[0]-ux*2,EAVE-1.4,a2[1]-uz*2),(ap[0]-ux*2,EAVE+4,ap[1]-uz*2),(ap[0]+ux*2,EAVE+4,ap[1]+uz*2),want=(-perp[0],1,-perp[1]))
# tambour + dome (sommet 101 m au-dessus du sol)
TOP=g0+101.0; R=min(14.0,wf*.9); yd=EAVE+7
DR=24
cyl('PI',c[0],c[1],EAVE,yd+DR,R,32,top=False)
for i in range(16):  # colonnade du tambour
    a=2*math.pi*i/16; cyl('PI',c[0]+(R+.5)*math.cos(a),c[1]+(R+.5)*math.sin(a),yd,yd+DR,.6,8)
lathe('PI',c[0],c[1],[(R+.8,yd+DR),(R+.8,yd+DR+1.2),(R,yd+DR+1.2)],32)
H=TOP-(yd+DR+1.2)-20   # lanterne + fleche = 20 m
lathe('AR',c[0],c[1],[(R,yd+DR+1.2)]+[(R*math.cos(t*math.pi/2)*(1 if t<1 else 0.2),yd+DR+1.2+H*math.sin(t*math.pi/2)) for t in [i/10 for i in range(1,11)]],32)
yl=yd+DR+1.2+H
cyl('PI',c[0],c[1],yl-.5,yl+9,2.6,16); lathe('AR',c[0],c[1],[(3.2,yl+9),(2.8,yl+10),(0,yl+20)],16)
save('Basilique')

# ---------------- Remparts : murs BD TOPO (nature Mur) de l'enceinte
new()
W=[]
for x in json.load(open('ign/lin.json',encoding='utf-8')):
    if x['properties']['nature']=='Mur':
        g=x['geometry']['coordinates']; pts=g if x['geometry']['type']=='LineString' else g[0]
        r=[loc(q[0],q[1]) for q in pts]
        if 1200<r[0][0]<1700 and 250<r[0][1]<700 and sum(math.dist(r[i],r[i+1]) for i in range(len(r)-1))>8: W.append(r)
CTR=(1420.,455.)
GATES={'Porte des Dunes':(1248,403),'Porte Neuve':(1555,285),'Porte des Degrés':(1616,419),'Porte Gayole':(1485,609)}
def gate_near(p): return any(math.dist(p,g)<6.0 for g in GATES.values())
HW=1.3; WH=7.5; towers=[]
for w in W:
    pts=[w[0]]
    for a,b in zip(w,w[1:]):
        n=max(1,int(math.dist(a,b)//3)); pts+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(1,n+1)]
    for i in range(1,len(w)-1):
        a,b,cc=w[i-1],w[i],w[i+1]; t1=math.atan2(b[1]-a[1],b[0]-a[0]); t2=math.atan2(cc[1]-b[1],cc[0]-b[0]); d=abs((t2-t1+math.pi)%(2*math.pi)-math.pi)
        if d>math.radians(35): towers.append(b)
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]; m=((a[0]+b[0])/2,(a[1]+b[1])/2)
        dx,dz=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dz)
        if l<1e-6 or gate_near(m): continue
        ux,uz=dx/l,dz/l; nx,nz=-uz,ux
        if (m[0]-CTR[0])*nx+(m[1]-CTR[1])*nz<0: nx,nz=-nx,-nz   # normale vers l'exterieur
        ga,gb=G(*a),G(*b); ta,tb=ga+WH,gb+WH
        for s_ in (-1,1):   # faces exterieure puis interieure
            pa=(a[0]+nx*HW*s_,a[1]+nz*HW*s_); pb=(b[0]+nx*HW*s_,b[1]+nz*HW*s_)
            quad('PI',(pa[0],ga-2,pa[1]),(pb[0],gb-2,pb[1]),(pb[0],tb,pb[1]),(pa[0],ta,pa[1]),want=(nx*s_,0,nz*s_))
        quad('PI',(a[0]-nx*HW,ta,a[1]-nz*HW),(b[0]-nx*HW,tb,b[1]-nz*HW),(b[0]+nx*HW,tb,b[1]+nz*HW),(a[0]+nx*HW,ta,a[1]+nz*HW),want=(0,1,0))
        # parapet cranele cote exterieur
        for f in (0.12,0.62):
            q=(a[0]+dx*(f+.13),a[1]+dz*(f+.13)); gq=G(*q)+WH
            obox('PI',q[0]+nx*(HW-.25),q[1]+nz*(HW-.25),gq,gq+1.1,(ux,uz),.75,.25)
        # talus engazonne cote exterieur
        o0=(a[0]+nx*HW,a[1]+nz*HW); o1=(a[0]+nx*9,a[1]+nz*9); p0=(b[0]+nx*HW,b[1]+nz*HW); p1=(b[0]+nx*9,b[1]+nz*9)
        quad('HE',(o0[0],ga+3.4,o0[1]),(p0[0],gb+3.4,p0[1]),(p1[0],G(*p1)+.12,p1[1]),(o1[0],G(*o1)+.12,o1[1]),want=(nx,1.2,nz))
def tower(x,z,r=4.3,h=WH+2.2,roof=False):
    g=G(x,z); cyl('PI',x,z,g-2,g+h,r,16); lathe('PI',x,z,[(r,g+h),(r+.7,g+h),(r+.7,g+h+.7),(r,g+h+.7)],16)
    if roof: cone('AR',x,z,g+h+.7,g+h+7,r+.9,16)
    else:
        for i in range(8): a=2*math.pi*i/8; cyl('PI',x+(r+.1)*math.cos(a)*.9,z+(r+.1)*math.sin(a)*.9,g+h+.7,g+h+1.8,.55,6)
cand=[]
for tw in towers:
    pass
sel_t=[]
for tw in towers:
    if all(math.dist(tw,q)>38 for q in sel_t) and not any(math.dist(tw,g)<16 for g in GATES.values()): sel_t.append(tw)
towers=sel_t
for t in towers: tower(*t)
# portes : deux tours rondes a poivriere, linteau au-dessus du passage, murs de flanc
for nm,gp in GATES.items():
    best=None
    for w in W:
        for a,b in zip(w,w[1:]):
            dx,dz=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dz)
            if l<1e-6: continue
            t=((gp[0]-a[0])*dx+(gp[1]-a[1])*dz)/l/l; t=min(max(t,0),1); q=(a[0]+dx*t,a[1]+dz*t); d=math.dist(q,gp)
            if best is None or d<best[0]: best=(d,q,(dx/l,dz/l))
    d,q,(ux,uz)=best; nx,nz=-uz,ux; g=G(*q)
    for s_ in(-1,1): tower(q[0]+ux*8.2*s_,q[1]+uz*8.2*s_,r=5.2,h=WH+4,roof=True)
    obox('PI',q[0],q[1],g+4.6,g+WH+2,(ux,uz),8.5,HW+.5)
    for s_ in(-1,1): obox('PI',q[0]+ux*3.4*s_,q[1]+uz*3.4*s_,g-.2,g+4.6,(ux,uz),.8,HW+.4)
    print(nm,'%.0f %.0f'%q,'dist',round(d,1))
print('tours',len(towers),'tronçons',len(W))
save('Remparts')

# ---------------- Chateau-Musee (Chateau d'Aumont)
new(); r,p=F['chateau']; c=cen(r); gf=lambda x,z:G(x,z); g0=min(G(*q) for q in r); EAVE=g0+p['hauteur']
walls('PI',r,G,EAVE); hip('AR',r,EAVE,6.0,c,0.45)
# tours rondes aux angles convexes marques (tous les 15 m mini), toit en poivriere
ar=sarea(r); sel=[]
for i in range(len(r)):
    a,b,cc=r[i-1],r[i],r[(i+1)%len(r)]; cr=(b[0]-a[0])*(cc[1]-b[1])-(b[1]-a[1])*(cc[0]-b[0]); ang=abs((math.atan2(cc[1]-b[1],cc[0]-b[0])-math.atan2(b[1]-a[1],b[0]-a[0])+math.pi)%(2*math.pi)-math.pi)
    if cr*ar>0 and ang>math.radians(35): sel.append((ang,b))
sel.sort(key=lambda t:-t[0]); done=[]
for ang,b in sel:
    if all(math.dist(b,q)>14 for q in done) and len(done)<6: done.append(b)
for b in done:
    g=G(*b); cyl('PI',b[0],b[1],g-2,EAVE+3,4.2,16); lathe('PI',b[0],b[1],[(4.2,EAVE+3),(4.8,EAVE+3),(4.8,EAVE+3.8),(4.0,EAVE+3.8)],16); cone('AR',b[0],b[1],EAVE+3.8,EAVE+11,4.6,16)
# douves : anneau d'eau + murettes, pont de pierre
rin=offset(r,6.0); rout=offset(r,16.0); wl=g0-0.8
n=len(r)
for i in range(n):
    j=(i+1)%n
    quad('EA',(rin[i][0],wl,rin[i][1]),(rin[j][0],wl,rin[j][1]),(rout[j][0],wl,rout[j][1]),(rout[i][0],wl,rout[i][1]),want=(0,1,0))
    for rr,s_ in((rin,1),(rout,-1)):   # murettes de pierre (1,6 m au-dessus de l'eau)
        a,b=rr[i],rr[j]; dx,dz=b[0]-a[0],b[1]-a[1]; sgn=1 if ar>0 else -1
        out=(dz*sgn*s_,0,-dx*sgn*s_)
        quad('PI',(a[0],wl-.2,a[1]),(b[0],wl-.2,b[1]),(b[0],wl+1.6,b[1]),(a[0],wl+1.6,a[1]),want=out)
        quad('PI',(a[0],wl+1.6,a[1]),(b[0],wl+1.6,b[1]),(b[0]+dz*sgn*s_*.0,wl+1.6,b[1]),(a[0],wl+1.6,a[1]),want=(0,1,0))
# pont : face au centre de l'enceinte
k0=min(range(n),key=lambda i:math.dist(r[i],CTR)); a=r[k0]; d=(CTR[0]-a[0],CTR[1]-a[1]); l=math.hypot(*d); d=(d[0]/l,d[1]/l); b0=(a[0]+d[0]*5,a[1]+d[1]*5)
obox('PI',b0[0]+d[0]*5.5,b0[1]+d[1]*5.5,wl+.4,wl+1.6,(d[0],d[1]),7.5,2.2)
save('Chateau')

# ---------------- Beffroi (tour BD TOPO) : fut de pierre, beffroi octogonal, coiffe d'ardoise
new(); r,p=F['beffroi']; c=cen(r); g0=min(G(*q) for q in r); xs=[q[0] for q in r]; zs=[q[1] for q in r]; hw=max(min(max(xs)-min(xs),max(zs)-min(zs))/2,3.2)
Y1=g0+30
obox('PI',c[0],c[1],g0-2,Y1,(1,0),hw,hw)
obox('PI',c[0],c[1],Y1,Y1+.9,(1,0),hw+.6,hw+.6)
cyl('PI',c[0],c[1],Y1+.9,Y1+8,hw*.8,8,top=False); lathe('PI',c[0],c[1],[(hw*.8,Y1+8),(hw*.95,Y1+8),(hw*.95,Y1+8.8),(hw*.8,Y1+8.8)],8)
lathe('AR',c[0],c[1],[(hw*.95,Y1+8.8),(hw*.9,Y1+11),(hw*.35,Y1+14),(0,Y1+19)],8)
save('Beffroi')

# positions de cameras de controle (repere UE cm : X=100x-6800, Y=100z+11300)
def ue(x,z,h): return [100*x-6800,100*z+11300,100*(G(x,z)+h)]
bc=cen(F['basilique'][0]); cc=cen(F['chateau'][0]); bf=cen(F['beffroi'][0]); gd=GATES['Porte des Dunes']
cams={'HV1':(ue(bc[0]+50,bc[1]+150,55),ue(bc[0],bc[1],45)),'HV2':(ue(gd[0]-70,gd[1]+25,14),ue(gd[0]+8,gd[1],6)),'HV3':(ue(cc[0]+60,cc[1]-70,30),ue(cc[0],cc[1],8)),'HV4':(ue(bf[0]-35,bf[1]+45,22),ue(bf[0],bf[1],25))}
json.dump(cams,open('ign/hvcams.json','w'))
