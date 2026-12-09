# photo aérienne IGN à 10 cm : python ortho.py nom x0 z0 x1 z1 (coordonnées du jeu)
import sys,urllib.request,urllib.parse,io
from PIL import Image,ImageDraw
n=sys.argv[1];x0,z0,x1,z1=map(float,sys.argv[2:])
W,H=int((x1-x0)*10),int((z1-z0)*10)
p=dict(SERVICE='WMS',VERSION='1.3.0',REQUEST='GetMap',LAYERS='ORTHOIMAGERY.ORTHOPHOTOS',STYLES='',CRS='EPSG:2154',BBOX=f'{601250+x0},{7070750-z1},{601250+x1},{7070750-z0}',WIDTH=W,HEIGHT=H,FORMAT='image/jpeg')
im=Image.open(io.BytesIO(urllib.request.urlopen('https://data.geopf.fr/wms-r/wms?'+urllib.parse.urlencode(p),timeout=60).read())).convert('RGB')
d=ImageDraw.Draw(im)
for x in range(int(x0//10+1)*10,int(x1),10): d.line([((x-x0)*10,0),((x-x0)*10,8)],fill='yellow');d.text(((x-x0)*10-8,10),str(x),fill='yellow')
for z in range(int(z0//10+1)*10,int(z1),10): d.line([(0,(z-z0)*10),(8,(z-z0)*10)],fill='yellow');d.text((10,(z-z0)*10-5),str(z),fill='yellow')
im.save(f'photos/ortho-{n}.jpg')
