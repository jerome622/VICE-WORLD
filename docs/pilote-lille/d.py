import json,re,os,urllib.request,time
from PIL import Image,ImageDraw
d=json.load(open('commons.json',encoding='utf8'))['query']['pages']
keep=[p for p in d.values() if re.search(r'Boulogne|Fontaine boulogne|Vieux centre',p['title']) and re.search(r'\.(jpe?g)$',p['title'],re.I)]
keep.sort(key=lambda p:p['title'])
os.makedirs('photos',exist_ok=True)
cells=[]
for n,p in enumerate(keep,1):
    f=f'photos/{n:02d}.jpg'
    for t in range(4):
        try:
            if not os.path.exists(f):
                r=urllib.request.urlopen(urllib.request.Request(p['imageinfo'][0]['thumburl'],headers={'User-Agent':'pilote-fidelite'}));open(f,'xb').write(r.read());time.sleep(1.5)
            break
        except Exception as e: print(n,e);time.sleep(10)
    print(n,p['title'][5:])
    if os.path.exists(f):
        im=Image.open(f).convert('RGB');im.thumbnail((480,360));c=Image.new('RGB',(480,360));c.paste(im,(0,0));ImageDraw.Draw(c).rectangle((0,0,34,20),fill='black');ImageDraw.Draw(c).text((6,4),str(n),fill='yellow');cells.append(c)
sheet=Image.new('RGB',(2400,360*((len(cells)+4)//5)))
for i,c in enumerate(cells): sheet.paste(c,((i%5)*480,(i//5)*360))
sheet.save('apercu-photos.jpg',quality=80)
