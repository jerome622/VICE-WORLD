import json,urllib.request,math
from PIL import Image,ImageDraw
D='F:/VICE-WORLD/public/data/boulogne/'
o=json.load(open(D+'manifest.json',encoding='utf8'))['origin']
P=[]
for p in json.load(open(D+'1202_14140.decor.json',encoding='utf8'))['parkings']:
    r=[v/10 for v in p['ring']]; pts=list(zip(r[::2],r[1::2]))
    a=abs(sum(x1*y2-x2*y1 for (x1,y1),(x2,y2) in zip(pts,pts[1:]+pts[:1])))/2
    cx=sum(x for x,_ in pts)/len(pts); cz=sum(y for _,y in pts)/len(pts)
    if math.hypot(cx-47,cz-616)<150: P.append(pts); print(int(a),[(round(x),round(y)) for x,y in pts])
xs=[x for r in P for x,_ in r]; zs=[y for r in P for _,y in r]
x0,x1,z0,z1=min(xs)-20,max(xs)+20,min(zs)-20,max(zs)+20
print('cadre',x0,x1,z0,z1,'origine',o)
W,H=int((x1-x0)*8),int((z1-z0)*8)
u=f"https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:2154&BBOX={o['e']+x0},{o['n']-z1},{o['e']+x1},{o['n']-z0}&WIDTH={W}&HEIGHT={H}&FORMAT=image/jpeg"
open('liane_ortho.jpg','wb').write(urllib.request.urlopen(u).read())
im=Image.open('liane_ortho.jpg').convert('RGB'); d=ImageDraw.Draw(im)
for r in P: d.line([((x-x0)*8,(y-z0)*8) for x,y in r+r[:1]],fill=(255,255,0),width=3)
im.save('liane_contour.png'); print(W,H)
