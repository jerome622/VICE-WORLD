# Buissons et touffes d'herbe proceduraux (cartes de feuillage) -> SourceAssets/Arbres/Buisson_*.glb, Herbe_0.glb + herbe_card.png
import numpy as np,math,random,sys
sys.path.insert(0,'.')
from glbw import write_glb2
from PIL import Image,ImageDraw
OUT='../LesQuais-PC/SourceAssets/Arbres/'
# --- texture de lames d'herbe (fond transparent)
S=512; im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im); r=random.Random(3)
for i in range(26):
    x0=S*(0.1+0.8*r.random()); h=S*r.uniform(.45,.95); w=S*r.uniform(.035,.06); lean=r.uniform(-.18,.18)*S
    g=r.randint(-18,18); col=(70+g,118+g,38+g//2,255) if r.random()>.25 else (104+g,138+g,46,255)
    P=[(x0-w,S),(x0+w,S),(x0+lean*.5+w*.5,S-h*.55),(x0+lean,S-h)]
    d.polygon(P,fill=col)
im.save(OUT+'herbe_card.png')
def cards(n,rad,hgt,size,seed,flat):
    rr=random.Random(seed); P=[];N=[];U=[];I=[]
    for _ in range(n):
        a=rr.uniform(0,2*math.pi); rho=rad*math.sqrt(rr.random())
        c=np.array([rho*math.cos(a),rho*math.sin(a),0.])
        c[2]=hgt*(1-(rho/rad)**2)*rr.uniform(.55,1.0)+size*.3*(0 if flat else 1)
        yaw=rr.uniform(0,math.pi); ax=np.array([math.cos(yaw),math.sin(yaw),0.])
        up=np.array([0,0,1.]) if flat else np.cross(ax,[math.sin(yaw+.3),-math.cos(yaw+.3),rr.uniform(.2,.9)]); up=up/np.linalg.norm(up)
        if flat: up=np.array([ax[1]*0.0,0,1.])
        sz=size*rr.uniform(.8,1.2); k=len(P)
        for u,v in ((0,0),(1,0),(1,1),(0,1)):
            if flat: pos=c*0+np.array([0,0,0.])+ax*(u-.5)*sz+up*v*sz*0.9+np.array([c[0],c[1],0])
            else: pos=c+ax*(u-.5)*sz+up*(v-.5)*sz
            P.append(pos); N.append(np.array([0,0,1.])); U.append((u,1-v))
        I.extend([k,k+1,k+2,k,k+2,k+3,k,k+2,k+1,k,k+3,k+2])
    return P,N,U,I
conv=lambda A:np.array(A,np.float32)[:,[0,2,1]]
for k in range(2):
    P,N,U,I=cards(46,0.55,0.55,0.55,20+k,False)
    c=np.mean(P,0); N=[ (p-c)/np.linalg.norm(p-c) for p in P ]
    write_glb2(OUT+'Buisson_%d.glb'%k,[('Leaf',conv(P),conv(N),U,I)])
P=[];N=[];U=[];I=[]
for yaw in (0,60,120):   # trois cartes croisees = une touffe
    a=math.radians(yaw); ax=np.array([math.cos(a),math.sin(a),0.]); k=len(P)
    for u,v in ((0,0),(1,0),(1,1),(0,1)):
        P.append(ax*(u-.5)*0.55+np.array([0,0,v*0.45])); N.append(np.array([0,0,1.])); U.append((u,1-v))
    I.extend([k,k+1,k+2,k,k+2,k+3,k,k+2,k+1,k,k+3,k+2])
write_glb2(OUT+'Herbe_0.glb',[('Lame',conv(P),conv(N),U,I)])
print('vegetation ok')
