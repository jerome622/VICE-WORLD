import numpy as np,math,random,sys,os
sys.path.insert(0,'.')
from glbw import write_glb2
from PIL import Image,ImageDraw,ImageFilter
OUT='../LesQuais-PC/SourceAssets/Arbres/'; os.makedirs(OUT,exist_ok=True)
# ---- texture de feuillage : rameau de platane avec ~18 feuilles lobees, fond transparent
def leaf_card(seed,size=1024):
    r=random.Random(seed); S=size*2
    im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    def leaf(cx,cy,ang,L,col):
        pts=[]
        for t in np.linspace(0,1,24):  # contour palme a 5 lobes
            w=math.sin(math.pi*t)**0.8*L*0.42*(1+0.28*math.sin(t*math.pi*5))
            pts.append((t*L,w))
        pts+= [(x,-w) for x,w in reversed(pts)]
        ca,sa=math.cos(ang),math.sin(ang)
        P=[(cx+x*ca-y*sa,cy+x*sa+y*ca) for x,y in pts]
        d.polygon(P,fill=col)
        d.line([(cx,cy),(cx+L*ca,cy+L*sa)],fill=tuple(max(0,c-35) for c in col[:3])+(255,),width=max(2,int(L/55)))
        for t in (0.3,0.5,0.7):
            for s_ in (-1,1):
                a2=ang+s_*0.9; x0=cx+L*t*ca; y0=cy+L*t*sa
                d.line([(x0,y0),(x0+L*0.28*math.cos(a2),y0+L*0.28*math.sin(a2))],fill=tuple(max(0,c-25) for c in col[:3])+(255,),width=max(1,int(L/90)))
    # tige centrale
    for n in range(20):
        t=n/19; ang=-math.pi/2+r.uniform(-0.15,0.15)
        px=S*0.5+math.sin(t*3)*S*0.05; py=S*(0.95-0.85*t)
        for s_ in (-1,1):
            a=-math.pi/2+s_*r.uniform(0.9,1.5); L=S*r.uniform(0.10,0.16)*(1-0.3*t)
            g=r.randint(-14,14); col=(66+g,108+g,38+g//2,255) if r.random()>.2 else (92+g,120+g,40,255)
            leaf(px,py,a,L,col)
    leaf(S*0.5,S*0.2,-math.pi/2,S*0.15,(74,116,42,255))
    d.line([(S*0.5,S*0.98),(S*0.5,S*0.2)],fill=(70,52,30,255),width=10)
    return im.resize((size,size),Image.LANCZOS)
for k in range(2): leaf_card(k).save(OUT+f'feuille_{k}.png')
# ---- arbre
def tree(seed):
    r=random.Random(seed); np.random.seed(seed)
    BP=[];BN=[];BU=[];BI=[]; LP=[];LN=[];LU=[];LI=[]
    leaves=[]
    def tube(p0,p1,r0,r1,seg=7):
        d=np.subtract(p1,p0); L=np.linalg.norm(d); d=d/L
        a=np.cross(d,[0,0,1] if abs(d[2])<0.9 else [1,0,0]); a/=np.linalg.norm(a); b=np.cross(d,a)
        k0=len(BP)
        for i in range(seg+1):
            t=2*math.pi*i/seg; nrm=a*math.cos(t)+b*math.sin(t)
            for pp,rr,v in ((p0,r0,0),(p1,r1,L/1.6)):
                BP.append(pp+nrm*rr); BN.append(nrm); BU.append((i/seg*max(1,rr*7),v))
        for i in range(seg):
            a0=k0+i*2; BI.extend([a0,a0+1,a0+2,a0+1,a0+3,a0+2])
    def branch(p,d,L,rad,depth):
        d=d/np.linalg.norm(d); n=3 if depth==0 else 2; pts=[p]
        cur=p; dd=d
        for s in range(n):
            dd=dd+np.array([r.uniform(-.18,.18),r.uniform(-.18,.18),r.uniform(-.02,.1)]); dd/=np.linalg.norm(dd)
            nxt=cur+dd*L/n; tube(cur,nxt,rad*(1-.28*s/n),rad*(1-.28*(s+1)/n)); cur=nxt; pts.append(cur)
            if depth>=2: leaves.append((cur.copy(),dd))
        if depth>=3: leaves.append((cur.copy(),dd)); return
        k=r.randint(4,5) if depth==0 else 3
        for j in range(k):
            ang=r.uniform(0,2*math.pi); up=r.uniform(.3,.7) if depth==0 else r.uniform(.15,.55)
            nd=np.array([math.cos(ang),math.sin(ang),up])+dd*(1.0 if depth else 0.4)
            base=pts[min(len(pts)-1,1+ (j%2))]
            branch(base,nd,L*(0.66 if depth else 0.72),rad*0.55,depth+1)
    H=3.4+r.uniform(-.4,.5)
    branch(np.array([0,0,0.]),np.array([r.uniform(-.06,.06),r.uniform(-.06,.06),1.]),H,0.27,0)
    allp=np.array([l[0] for l in leaves]); ctr=allp.mean(0)
    for (p,dd) in leaves:
        for c in range(9):
            q=p+np.random.normal(0,.55,3)*np.array([1,1,.8])
            nx=np.random.normal(0,1,3); nx[2]*=.3; nx/=np.linalg.norm(nx)
            ny=np.cross(nx,[0,0,1.]); ny/=np.linalg.norm(ny); nz=np.cross(nx,ny)
            sz=r.uniform(.8,1.25); tilt=r.uniform(-.7,.7)
            a=nx*sz; b=(ny*math.cos(tilt)+nz*math.sin(tilt))*sz
            k0=len(LP)
            for (u,v) in ((0,0),(1,0),(1,1),(0,1)):
                pos=q+a*(u-.5)+b*(v-.5)+(np.array([0,0,1.])*0)
                LP.append(pos); nn=pos-ctr; nn/=np.linalg.norm(nn); LN.append(nn); LU.append((u,1-v))
            LI.extend([k0,k0+1,k0+2,k0,k0+2,k0+3,k0,k0+2,k0+1,k0,k0+3,k0+2])
    def conv(P):  # monde z haut (m) -> glTF y haut
        P=np.array(P,np.float32); return P[:,[0,2,1]]*np.array([1,1,1],np.float32)
    # axes : UE X=gx, Y=gz, Z=gy -> notre (x,y,z)=(gx,gz,gy)
    return [('Bark',conv(BP),conv(BN),BU,BI),('Leaf',conv(LP),conv(LN),LU,LI)]
for k in range(3):
    write_glb2(OUT+f'Platane_{k}.glb',tree(10+k)); print('arbre',k)
