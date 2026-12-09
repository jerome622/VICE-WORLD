# planche 4 vues avec les mêmes repères, placés à la main
from PIL import Image,ImageDraw,ImageFont
P='F:/VICE-WORLD/docs/pilote-lille/photos/'
f=ImageFont.truetype('arialbd.ttf',30);g=ImageFont.truetype('arial.ttf',24)
vues=[('Photo 22 (2013)',P+'22.jpg'),('Photo 4 (2008)',P+'04.jpg'),('Jeu, angle photo 22','jeu-22.jpg'),('Jeu, angle photo 4','jeu-04.jpg')]
import json
R=json.load(open('reperes.json'))
c=Image.new('RGB',(1930,2750),'white');d=ImageDraw.Draw(c)
for n,(t,path) in enumerate(vues):
    im=Image.open(path).convert('RGB');e=ImageDraw.Draw(im)
    for L,(x,y) in R[n].items():
        e.ellipse((x-24,y-24,x+24,y+24),fill='black',outline='yellow',width=3);e.text((x,y),L,font=f,fill='yellow',anchor='mm')
    X,Y=(n%2)*970,(n//2)*1340;c.paste(im,(X,Y+45));d.text((X+8,Y+8),t,font=f,fill='black')
d.text((8,2690),'A immeuble d angle (184)   B Petite Auberge (196)   C pignon gris a horloge   D maison jaune   E mur en ruine   F immeuble de pierre de la boulangerie',font=g,fill='black')
c.save('planche-4-vues.jpg',quality=88)
