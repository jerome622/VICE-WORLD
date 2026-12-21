# sol de la Station Liane, tracé sur la photo IGN redressée (1 px = 5 cm ; X = px + -200, Y = px + 260)
from PIL import Image,ImageDraw
import numpy as np
W,H=3600,500
P=lambda X,Y:(X+1100,Y-260)
NORD=[(-1100,345),(340,345),(450,372),(760,375),(860,350),(960,335),(1390,338),(1430,360),(1500,312),(1700,325),(1930,362),(2300,365),(2400,340),(2500,330)]
SUD=[(-1100,480),(-960,560),(-700,628),(560,635),(640,592),(900,625),(1180,625),(1240,600),(1700,602),(1790,640),(1900,660),(2500,660)]
rng=np.random.default_rng(3)
def fond(c,g): return Image.fromarray(np.clip(np.array(c)+rng.normal(0,g,(H,W,1)),0,255).astype(np.uint8).repeat(1,2))
im=fond((150,138,122),6); d=ImageDraw.Draw(im)
for x in range(0,W,12): d.line([(x,0),(x,H)],fill=(132,121,106))
for y in range(0,H,12): d.line([(0,y),(W,y)],fill=(132,121,106))
road=[P(*p) for p in NORD]+[P(*p) for p in SUD[::-1]]
m=Image.new('L',(W,H)); ImageDraw.Draw(m).polygon(road,fill=255); im.paste(fond((82,81,79),7),(0,0),m); d=ImageDraw.Draw(im)
for k in (NORD,SUD): d.line([P(*p) for p in k],fill=(196,192,184),width=5)
blanc,jaune=(224,224,218),(214,176,52)
for Y,fin in ((403,1880),(524,1700)):
    for X in range(-1090,-200,20): d.rectangle([P(X,Y-2),P(X+10,Y+2)],fill=blanc)
    for X in range(-190,fin,20): d.rectangle([P(X,Y-2),P(X+10,Y+2)],fill=blanc)
for X in range(-1028,1780,130): d.rectangle([P(X,459),P(X+33,465)],fill=blanc)
for Y in range(390,590,26): d.rectangle([P(568,Y),P(636,Y+13)],fill=blanc)   # passage piéton
def bordure(k,x):
    for (ax,ay),(bx,by) in zip(k,k[1:]):
        if ax<=x<=bx: return ay+(by-ay)*(x-ax)/(bx-ax)
    return k[-1][1]
def zigzag(k,sens,a,b,p=44):   # suit la bordure, côté chaussée
    pts=[P(x,bordure(k,x)+sens*(9 if i%2==0 else 46)) for i,x in enumerate(a+i*p/2 for i in range(int((b-a)*2/p)+1))]
    d.line(pts,fill=jaune,width=3)
for a,b in ((-1060,-520),(-420,-280),(-150,30),(225,350),(980,1380),(1500,1900)): zigzag(NORD,1,a,b)
for a,b in ((-690,-360),(-280,-60),(80,500),(660,900),(1130,1230),(1340,1660)): zigzag(SUD,-1,a,b)
for Y in range(385,635,26): d.rectangle([P(2420,Y),P(2470,Y+13)],fill=blanc)   # passage piéton est
cx,cy=P(2010,524)
d.ellipse([cx-52,cy-52,cx+52,cy+52],fill=blanc); d.ellipse([cx-44,cy-44,cx+44,cy+44],fill=(128,122,114))   # petit rond-point
# damier à l'entrée du rond-point
courbe=[(1915,405),(1850,470),(1795,550),(1765,640)]
import math
s=[]
for a,b in zip(courbe,courbe[1:]):
    n=int(math.dist(a,b)//14)
    s+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,(b[0]-a[0])/math.dist(a,b),(b[1]-a[1])/math.dist(a,b)) for i in range(n)]
for i,(x,y,tx,ty) in enumerate(s):
    for j in range(3):
        if (i+j)%2==0:
            o=(j-1)*14
            d.polygon([P(x+tx*t-ty*(o+q),y+ty*t+tx*(o+q)) for t,q in ((-7,-7),(7,-7),(7,7),(-7,7))],fill=blanc)
# massif planté près de l'entrée du rond-point
d.rounded_rectangle([P(1560,645),P(1730,680)],14,fill=(62,84,44))
im.save('F:/VICE-WORLD/public/textures/boulogne/liane-station.jpg',quality=92)
