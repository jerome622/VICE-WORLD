import sys,glob,os
from PIL import Image,ImageDraw
files=sorted(glob.glob(sys.argv[1]+'/*.jpg')) if os.path.isdir(sys.argv[1]) else sys.argv[1:-1]
cols=3;W,H=550,350
out=Image.new('RGB',(cols*W,((len(files)+cols-1)//cols)*H),'white')
for i,f in enumerate(files):
    im=Image.open(f).convert('RGB'); im.thumbnail((W,H)); out.paste(im,(i%cols*W,i//cols*H))
    d=ImageDraw.Draw(out); d.rectangle([i%cols*W,i//cols*H,i%cols*W+220,i//cols*H+16],fill='black'); d.text((i%cols*W+4,i//cols*H+2),os.path.basename(f),fill='white')
out.save(sys.argv[-1])
