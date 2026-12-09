import json
from PIL import Image,ImageDraw,ImageFont
a=json.load(open('anomalies.json',encoding='utf8'));S=3;X0,Z0=480,-200
W,H=462*S,528*S
img=Image.new('RGB',(W+330,H),'white');d=ImageDraw.Draw(img);f=ImageFont.truetype('arial.ttf',18)
P=lambda x,z:((x-X0)*S,(z-Z0)*S)
for t in ('1203_14140','1203_14141','1204_14140','1204_14141'):
    s=json.load(open(f'F:/VICE-WORLD/public/data/boulogne/{t}.json',encoding='utf8'))
    for b in s['buildings']:
        r=b['ring'];pts=[P(r[i]/10,r[i+1]/10) for i in range(0,len(r),2)]
        if len(pts)>2:d.polygon(pts,fill=(205,205,205))
d.line([P(*p) for p in a['ring']+a['ring'][:1]],fill=(0,0,0),width=2)
col={'terrain_traverse':(220,0,0),'surface_flottante':(255,130,0),'trottoir_dans_porte':(0,90,220),'surfaces_confondues':(160,0,200),'terrain_creux':(120,80,30),'terrain_bosse':(0,140,60)}
for t,c in col.items():
    for g in a['groupes']:
        if g['type']==t:
            for x,z in g['tous']:
                u,v=P(x,z);d.rectangle([u,v,u+2,v+2],fill=c)
for n,(t,c) in enumerate(col.items()):
    d.rectangle([W+15,30+n*34,W+35,50+n*34],fill=c);d.text((W+45,30+n*34),t.replace('_',' '),font=f,fill='black')
img.save('carte-anomalies.png')
