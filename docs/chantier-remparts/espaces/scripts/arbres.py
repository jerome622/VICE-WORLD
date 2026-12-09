# Arbres mesurés au laser IGN dans les remparts → src/boulogne/espaces-arbres.ts
import json,array,math,re
from PIL import Image,ImageDraw
D='docs/chantier-remparts/espaces/'
x0,z0,W,H=460,-220,1020,1130
mns=array.array('f',open(D+'photos/MNS.bil','rb').read()); mnt=array.array('f',open(D+'photos/MNT.bil','rb').read())
R=json.loads(re.search(r'RING.*?= (\[\[.*?\]\])\n',open('src/boulogne/remparts.ts').read(),re.S).group(1))
def inr(x,z):
    c=False
    for i,a in enumerate(R):
        b=R[(i+1)%len(R)]
        if (a[1]>z)!=(b[1]>z) and x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]): c=not c
    return c
px=lambda x,z:((x-x0)*2,(z-z0)*2)
# masque : bâtiments (+1,5 m), murs des remparts, monuments
mask=Image.new('L',(W,H),0); d=ImageDraw.Draw(mask)
for s in ['1203_14140','1203_14141','1204_14140','1204_14141']:
    for b in json.load(open(f'public/data/boulogne/{s}.json'))['buildings']:
        p=[px(b['ring'][i]/10,b['ring'][i+1]/10) for i in range(0,len(b['ring']),2)]
        d.polygon(p,fill=1); d.line(p+[p[0]],fill=1,width=6)
M=json.load(open('public/data/boulogne/monuments.json'))
for w in M['walls']: d.line([px(w[0],w[1]),px(w[2],w[3])],fill=1,width=5)
mask=mask.load()
# couleur : photo aérienne du jeu (vert)
orthos={}
for s in ['1203_14140','1203_14141','1204_14140','1204_14141']:
    j=json.load(open(f'public/data/boulogne/{s}.json')); orthos[s]=(j['x']/10,j['z']/10,j['size']/10,Image.open(f'public/data/boulogne/ortho/{s}.jpg').convert('RGB'))
def colour(x,z):
    for ox,oz,sz,im in orthos.values():
        if ox<=x<ox+sz and oz<=z<oz+sz: return im.getpixel((int((x-ox)/sz*(im.width-1)),int((z-oz)/sz*(im.height-1))))
    return (128,128,128)
def h(i,j): return mns[j*W+i]-mnt[j*W+i]
cand=[]
for j in range(6,H-6):
    for i in range(6,W-6):
        v=h(i,j)
        if v<3 or v>32 or mask[i,j]: continue
        x,z=x0+(i+.5)/2,z0+(j+.5)/2
        # sommet local dans un rayon de 2,5 m
        if any(h(i+a,j+b)>v for a in range(-5,6) for b in range(-5,6) if a*a+b*b<=25): continue
        if not inr(x,z): continue
        # feuillage : relief irrégulier (un toit est lisse)
        ring=[h(i+a,j+b) for a,b in ((3,0),(-3,0),(0,3),(0,-3),(2,2),(-2,-2),(2,-2),(-2,2))]
        rough=sum(abs(h(i+a+1,j+b)-2*h(i+a,j+b)+h(i+a-1,j+b)) for a in range(-3,4) for b in range(-3,4))/49
        cs=[colour(x+a,z+b) for a in (-1,0,1) for b in (-1,0,1)]
        green=sum(g>r*1.0 and g>b*0.98 for r,g,b in cs)/9
        shade=sum(sum(c)/3 for c in cs)/9<65
        if rough<0.35 or (green<0.45 and not (shade and rough>0.7)): continue
        if any(math.hypot(x-g['x'],z-g['z'])<11 for g in M['gates']): continue
        cand.append((v,x,z,rough,green))
cand.sort(reverse=True)
trees=[]
for v,x,z,*_ in cand:
    if all((x-a)**2+(z-b)**2>=max(3.2,min(v,c)*0.33)**2 for a,b,c in trees): trees.append((x,z,v))
print(len(trees),'arbres')
json.dump(trees,open(D+'photos/arbres.json','w'))
# image de contrôle sur la photo aérienne
big=Image.new('RGB',(W,H))
for ox,oz,sz,im in orthos.values(): big.paste(im.resize((int(sz*2),int(sz*2))),(int((ox-x0)*2),int((oz-z0)*2)))
d=ImageDraw.Draw(big)
d.polygon([px(*p) for p in R],outline='yellow')
for x,z,v in trees:
    a,b=px(x,z); d.ellipse([a-4,b-4,a+4,b+4],outline='red',width=2)
big.save(D+'photos/controle-arbres.jpg',quality=85)
