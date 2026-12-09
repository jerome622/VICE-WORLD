import sys
from PIL import Image
d=sys.argv[1]; n=sys.argv[2:]
ims=[Image.open(f'{d}/{x}.jpg').resize((640,400)) for x in n]
W=Image.new('RGB',(1280,400*((len(ims)+1)//2)))
for i,im in enumerate(ims): W.paste(im,((i%2)*640,(i//2)*400))
W.save(f'{d}/planche.jpg')
