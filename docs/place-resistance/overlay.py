# superpose le plan de place.ts (bornes, places, contour) à la photo aérienne : python overlay.py sortie.jpg
import re,sys,math
from PIL import Image,ImageDraw
src=open('F:/VICE-WORLD/src/boulogne/place.ts',encoding='utf8').read()
def pts(name):
    m=re.search(r'const '+name+r'[^=]*= (\[\[.*?\]\])\n',src); return eval(m.group(1))
PLACE=pts(r'PLACE: P\[\]'); WALK=pts(r'WALK: P\[\]')
blocks=[eval(re.sub(r'(\w+):',r'"\1":',b)) for b in re.findall(r'\{ from: \[.*? \}',src)]
im=Image.open('photos/ortho-place.jpg').convert('RGB'); d=ImageDraw.Draw(im)
px=lambda p:((p[0]-545)*10,p[1]*10)
d.polygon([px(p) for p in PLACE],outline=(255,255,0)); d.polygon([px(p) for p in WALK],outline=(0,255,255))
for b in blocks:
    dx,dz=b['to'][0]-b['from'][0],b['to'][1]-b['from'][1]; L=math.hypot(dx,dz); ux,uz=dx/L,dz/L; ax,az=uz,-ux
    n=int(L//b['pitch'])+1
    at=lambda i,s:(b['from'][0]+ux*i*b['pitch']+ax*s,b['from'][1]+uz*i*b['pitch']+az*s)
    h=b['depth']+0.2
    for i in range(n+1): d.line([px(at(i-0.5,-h)),px(at(i-0.5,h))],fill=(255,0,255),width=2)
    d.line([px(at(-0.5,-h)),px(at(n-0.5,-h))],fill=(255,0,255),width=2); d.line([px(at(-0.5,h)),px(at(n-0.5,h))],fill=(255,0,255),width=2)
im.save(sys.argv[1])
im.crop((300,150,1000,950)).save(sys.argv[1].replace('.jpg','-crop.jpg'))
