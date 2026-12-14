from PIL import Image,ImageChops,ImageDraw
import numpy as np
V=['portail-vert','jonc-sud','portel','faisceau-outreau']
for c,nom in [('J','jour'),('N','nuit'),('P','pluie'),('C','crépuscule')]:
    print('==',nom)
    for v in V:
        a=np.asarray(Image.open(f'incav{c}-{v}-on.jpg').convert('L'),float); b=np.asarray(Image.open(f'incap{c}-{v}-on.jpg').convert('L'),float)
        ao=np.asarray(Image.open(f'incav{c}-{v}-off.jpg').convert('L'),float); bo=np.asarray(Image.open(f'incap{c}-{v}-off.jpg').convert('L'),float)
        d=np.abs(a-b); mask=d>25  # pixels nettement changés
        # zone du pointillé = différence entre « on » et « off » de la version avant
        z=np.abs(a-ao)>30
        print(f'{v:18s} couche cachée : écart moyen {np.abs(ao-bo).mean():.2f} | avec pointillé : écart moyen {d.mean():.2f} | pixels du pointillé {int(z.sum()):6d} : luminance avant {a[z].mean() if z.any() else 0:.0f} -> après {b[z].mean() if z.any() else 0:.0f} | terrain voisin {ao[z].mean() if z.any() else 0:.0f}')
def planche(c,nom,out):
    W,H=700,400; im=Image.new('RGB',(W*2,(H+16)*4),(30,30,30)); d=ImageDraw.Draw(im)
    for i,v in enumerate(V):
        for j,(t,l) in enumerate([('av','avant'),('ap','après')]):
            x,y=j*W,i*(H+16); im.paste(Image.open(f'inc{t}{c}-{v}-tout.jpg').convert('RGB').resize((W,H)),(x,y)); d.text((x+4,y+H+2),f'{nom} {l} : {v}',fill=(255,255,255))
    im.save(out)
for c,nom,f in [('J','jour','jour'),('N','nuit','nuit'),('P','pluie','pluie'),('C','crépuscule','crepuscule')]: planche(c,nom,f'F:/VICE-WORLD-tests/rail/hist/p8-{f}.png')
