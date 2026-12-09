import json,sys
from PIL import Image,ImageDraw
cx,cz,R=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]); S=1000/(2*R)
im=Image.new('RGB',(1000,1000),'white'); d=ImageDraw.Draw(im); P=lambda x,z:((x-cx+R)*S,(z-cz+R)*S)
B=json.load(open('F:/VICE-WORLD/public/data/boulogne/1203_14141.json'))
for i,b in enumerate(B['buildings']):
    r=[(b['ring'][k]/10,b['ring'][k+1]/10) for k in range(0,len(b['ring']),2)]
    if any(abs(x-cx)<R and abs(z-cz)<R for x,z in r):
        d.polygon([P(*q) for q in r],outline='black',fill='#ddd'); d.text(P(sum(q[0] for q in r)/len(r)-1,sum(q[1] for q in r)/len(r)),str(i),fill='blue')
for ro in B['roads']:
    p=ro['pts']; d.line([P(p[k]/10,p[k+2]/10) for k in range(0,len(p),3)],fill='red',width=2)
for p in json.load(open('F:/VICE-WORLD/public/data/boulogne/1203_14141.osm.json',encoding='utf8'))['points']:
    if p.get('name') and abs(p['x']-cx)<R and abs(p['z']-cz)<R: x,y=P(p['x'],p['z']); d.ellipse((x-4,y-4,x+4,y+4),fill='green'); d.text((x+5,y-5),p['name'],fill='green')
im.save('F:/VICE-WORLD/docs/chantier-remparts/commerces/plan.png')
