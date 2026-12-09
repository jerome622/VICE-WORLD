from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('arialbd.ttf',28)
def sheet(items,out,w,h):
    c=Image.new('RGB',(len(items)*(w+10),h+44),'white');d=ImageDraw.Draw(c)
    for n,(t,i) in enumerate(items): c.paste(i,(n*(w+10),44));d.text((n*(w+10)+6,8),t,font=f,fill='black')
    c.save(out,quality=88)
ph=lambda k:Image.open(f'F:/VICE-WORLD/docs/pilote-lille/photos/{k}.jpg').convert('RGB')
av=lambda k:Image.open(f'../fidelite/apres/jeu-{k}.jpg');ap=lambda k:Image.open(f'apres/jeu-{k}.jpg')
for k,nom in (('22','compare-photo22.jpg'),('04','compare-photo4.jpg')):
    sheet([('PHOTO '+k,ph(k)),('AVANT',av(k)),('APRÈS',ap(k))],nom,960,1280)
z=lambda i,box:i.crop(box).resize((750,round(750*(box[3]-box[1])/(box[2]-box[0]))))
sheet([('PHOTO 04',z(ph('04'),(380,140,680,610))),('AVANT',z(av('04'),(360,100,660,570))),('APRÈS',z(ap('04'),(360,100,660,570)))],'compare-coupole.jpg',750,1175)
sheet([('PHOTO 22',z(ph('22'),(480,380,880,1000))),('AVANT',z(av('22'),(480,380,880,1000))),('APRÈS',z(ap('22'),(480,380,880,1000)))],'compare-ruine-fond.jpg',750,1162)
