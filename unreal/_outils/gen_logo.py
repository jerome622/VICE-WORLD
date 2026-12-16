from PIL import Image,ImageDraw,ImageFont
import math,os
OUT='../LesQuais-PC/SourceAssets/Enseigne/'; os.makedirs(OUT,exist_ok=True)
BLUE=(12,78,140); DEEP=(8,52,108)
def logo(d,cx,cy,R):
    d.ellipse([cx-R,cy-R,cx+R,cy+R],fill=BLUE)
    d.ellipse([cx-R*0.9,cy-R*0.9,cx+R*0.9,cy+R*0.9],outline=(255,255,255),width=max(2,int(R*0.05)))
    # poisson stylise
    fx,fy=cx,cy
    body=[(fx-R*.55,fy),(fx-R*.2,fy-R*.3),(fx+R*.25,fy-R*.22),(fx+R*.5,fy-R*.02),(fx+R*.25,fy+R*.22),(fx-R*.2,fy+R*.28)]
    d.polygon(body,fill=(255,255,255))
    d.polygon([(fx+R*.45,fy),(fx+R*.78,fy-R*.3),(fx+R*.74,fy+R*.3)],fill=(255,255,255))
    d.ellipse([fx-R*.4,fy-R*.1,fx-R*.32,fy-R*.02],fill=BLUE)
    for k in range(3):
        y=fy+R*(.5+k*.12)
        pts=[(fx-R*.7+i*R*.1,y+math.sin(i*1.1)*R*.035) for i in range(15)]
        d.line(pts,fill=(255,255,255),width=max(2,int(R*0.04)))
def font(sz):
    for f in ['C:/Windows/Fonts/arialbd.ttf','C:/Windows/Fonts/segoeuib.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f,sz)
    return ImageFont.load_default()
# enseigne : bandeau blanc, logo + NAUSICAA
W,H=1400,320; im=Image.new('RGB',(W,H),(238,240,240)); d=ImageDraw.Draw(im)
logo(d,170,H//2,130); f=font(210); d.text((340,H//2-6),'Nausicaá',font=f,fill=DEEP,anchor='lm')
im.save(OUT+'enseigne.png')
# boule bleue (equirectangulaire) : fond bleu, logo + slogan face avant (u=0.25)
W,H=2048,1024; b=Image.new('RGB',(W,H),(14,70,150)); d=ImageDraw.Draw(b)
logo(d,W//4,H//2-40,150); f=font(70); d.text((W//4,H//2+190),'Nausicaá',font=f,fill=(255,255,255),anchor='mm'); f2=font(38); d.text((W//4,H//2+255),'La Mer est sur Terre',font=f2,fill=(210,230,245),anchor='mm')
b.save(OUT+'boule.png')
print('ok')
