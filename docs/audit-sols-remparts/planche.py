import json
from PIL import Image,ImageDraw,ImageFont
L=json.load(open('captures/liste.json',encoding='utf8'));f=ImageFont.truetype('arialbd.ttf',18)
for part in range((len(L)+7)//8):
    c=Image.new('RGB',(1110,4*377),'white');d=ImageDraw.Draw(c)
    for n,e in enumerate(L[part*8:part*8+8]):
        x,y=(n%2)*560,(n//2)*377
        c.paste(Image.open(f"captures/{e['nom']}.jpg").resize((550,350)),(x,y+25))
        d.text((x+4,y+3),f"{e['nom']} · {e['rue']} · x {e['x']:.0f} z {e['z']:.0f}",font=f,fill='black')
    c.save(f'planche-{part+1}.jpg',quality=85)
