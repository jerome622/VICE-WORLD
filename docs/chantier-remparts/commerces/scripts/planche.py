import sys
from PIL import Image, ImageDraw
files=sys.argv[2:]; n=len(files); cols=3; W,H=640,480
im=Image.new('RGB',(cols*W,((n+cols-1)//cols)*H),'white')
for i,f in enumerate(files):
    p=Image.open(f).convert('RGB'); p.thumbnail((W,H)); x,y=(i%cols)*W,(i//cols)*H; im.paste(p,(x,y))
    d=ImageDraw.Draw(im); d.rectangle([x,y,x+220,y+16],fill='black'); d.text((x+3,y+2),f.split('/')[-1][:34],fill='white')
im.save(sys.argv[1],quality=88)
