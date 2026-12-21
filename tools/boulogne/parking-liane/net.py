# marquages mesurés sur la photo redressée (u, v), tracés nets puis remis dans le repère de la photo
import math
import numpy as np
from PIL import Image,ImageDraw
W,H,E=1260,1849,2
ang=math.degrees(math.atan2(0.347,0.938))
T=lambda u,v:(u*E,v*E)
L=Image.new('L',(W*E,H*E)); d=ImageDraw.Draw(L)
J=Image.new('L',(W*E,H*E)); dj=ImageDraw.Draw(J)
def trait(a,b,l=1.3): d.line([T(*a),T(*b)],fill=255,width=int(l*E))
def pointille(a,b,plein=4,vide=4):
    n=math.dist(a,b); 
    for k in range(int(n//(plein+vide))+1):
        t0=k*(plein+vide)/n; t1=min(1,t0+plein/n)
        trait(*[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for t in (t0,t1)])
# places en long le long des bords
def bord(s0,s1,p0,p1,premier):
    trait(s0,s1); pointille(p0,p1)
    v=premier
    while v<=min(s1[1],p1[1]):
        t=(v-s0[1])/(s1[1]-s0[1]); u=s0[0]+(s1[0]-s0[0])*t; w=p0[0]+(v-p0[1])/(p1[1]-p0[1])*(p1[0]-p0[0])
        trait((u,v),(w,v)); v+=46
bord((460,150),(478,1020),(480,150),(498,1020),196)
bord((940,600),(950,1022),(921,592),(931,1022),600)
bord((478,1430),(481,1648),(500,1430),(503,1648),1476)
for a,b in [((460,150),(565,150)),((565,150),(610,207)),((610,207),(795,445)),((795,445),(810,470)),((810,470),(842,485)),((842,485),(940,595)),((940,595),(921,592)),
            ((478,1430),(637,1430)),((637,1430),(637,1355)),((580,1020),(582,1350)),((580,1020),(600,1020)),((600,1020),(620,1040)),((478,1648),(503,1648))]: trait(a,b)
pointille((620,1040),(623,1115))
for v in (1085,1122): trait((600,v),(622,v))
for v0,v1 in ((1170,1215),(1252,1290)):
    for a,b in [((603,v0),(623,v0)),((603,v1),(623,v1)),((603,v0),(603,v1))]: trait(a,b)
    pointille((623,v0),(623,v1))
# rangées dos à dos : ligne centrale pleine, un repère tous les 2,5 m
def rangee(u0,plages,centre):
    x=lambda v:u0+0.011*(v-150)
    for v0,v1 in plages:
        if centre: trait((x(v0),v0),(x(v1),v1))
        v=v0
        while v<=v1:
            if centre: trait((x(v)-4,v),(x(v)+4,v))
            else: trait((x(v)-4,v),(x(v)+3,v),1.8); trait((x(v)+3,v),(x(v)+3,v+4),1.8)
            v+=20
A=[(220,520),(725,985),(1440,1625)]; B=[(385,445),(642,990),(1180,1560)]; C=[(560,1010),(1080,1415)]
for (g,m,dr),p in (((532,572,612),A),((661,700,741),B),((791,831,871),C)):
    rangee(g,p,False); rangee(m,p,True); rangee(dr,p,False)
    for v0,v1 in p:
        for v in (v0,v1): pointille((g+0.011*(v-150),v),(dr+0.011*(v-150),v),3,6)
# zones hachurées
def chevrons(pts):
    m=Image.new('L',L.size); ImageDraw.Draw(m).polygon([T(*p) for p in pts],fill=255)
    h=Image.new('L',L.size); dh=ImageDraw.Draw(h)
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]; k=min(xs)-60
    while k<max(xs)+60: dh.line([T(k,max(ys)),T(k+(max(ys)-min(ys)),min(ys))],fill=255,width=4*E); k+=10
    L.paste(255,(0,0),Image.fromarray(np.minimum(np.asarray(m),np.asarray(h))))
    for a,b in zip(pts,pts[1:]+pts[:1]): trait(a,b)
chevrons([(566,210),(575,205),(592,252),(578,252)])
chevrons([(702,392),(725,392),(742,415),(705,415)])
chevrons([(830,530),(840,530),(872,565),(832,565)])
chevrons([(800,1083),(822,1066),(850,1066),(870,1083)])
chevrons([(712,1505),(755,1502),(712,1542)])
for v in range(1035,1112,8): d.rectangle([T(948,v),T(969,v+4)],fill=255)   # passage piéton vers la rampe
for u,v in [(682,940),(734,940),(734,970)]: d.rectangle([T(u-7,v-7),T(u+7,v+7)],outline=255,width=2*E); d.ellipse([T(u-3,v-3),T(u+3,v+3)],outline=255,width=E)
for a,b in [((450,389),(755,389)),((600,709),(955,709)),((630,1350),(955,1350)),((750,1025),(955,1025)),((703,400),(708,720)),((708,720),(713,1350))]:
    dj.line([T(*a),T(*b)],fill=255,width=(2 if a[1]==1025 else 5)*E)
retour=lambda c:np.asarray(c.rotate(ang,resample=3,center=(630*E,924*E)))/255
trt,joint=retour(L),retour(J)
rng=np.random.default_rng(1)
g=rng.normal(0,4,(H*E,W*E))+np.asarray(Image.fromarray((rng.random((H//24,W//24))*255).astype(np.uint8)).resize((W*E,H*E),3)).astype(float)/255*12-6
out=np.stack([108+g,106+g,102+g],2)
out=out*(1-joint[...,None])+np.array([58,56,54])*joint[...,None]
photo=Image.open('liane_ortho.jpg').convert('RGB')
red=photo.rotate(-ang,resample=3,center=(630,924)).crop((712,715,845,815))  # fresque peinte au sol
pose=Image.new('RGB',(W,H)); pose.paste(red,(712,715)); mq=Image.new('L',(W,H)); ImageDraw.Draw(mq).rectangle((712,715,844,814),fill=255)
pose=np.asarray(pose.rotate(ang,resample=3,center=(630,924)).resize((W*E,H*E),3)).astype(float)
mq=np.asarray(mq.rotate(ang,center=(630,924)).resize((W*E,H*E)))>0
out[mq]=pose[mq]
out=out*(1-trt[...,None])+np.array([222,222,216])*trt[...,None]
Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save('F:/VICE-WORLD/public/textures/boulogne/liane-toit.jpg',quality=92)
Image.open('F:/VICE-WORLD/public/textures/boulogne/liane-toit.jpg').crop((200,300,2300,3500)).resize((1050,1600)).save('tex.png')
