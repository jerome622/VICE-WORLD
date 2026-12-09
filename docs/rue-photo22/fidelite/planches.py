from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('arialbd.ttf',28)
for k,nom in (('22','compare-photo22.jpg'),('04','compare-photo4.jpg')):
    items=[('PHOTO '+k,Image.open(f'F:/VICE-WORLD/docs/pilote-lille/photos/{k}.jpg').convert('RGB')),('AVANT',Image.open(f'avant/jeu-{k}.jpg')),('APRÈS',Image.open(f'apres/jeu-{k}.jpg'))]
    c=Image.new('RGB',(2910,1324),'white');d=ImageDraw.Draw(c)
    for n,(t,i) in enumerate(items): c.paste(i,(n*970,44));d.text((n*970+6,8),t,font=f,fill='black')
    c.save(nom,quality=88)
