# python planche.py <heure> <suffixe> <sortie> nom… : avant à gauche, après à droite
import sys
from PIL import Image, ImageDraw
h, suf, out, *ns = sys.argv[1:]
sheet = Image.new('RGB', (1100, 350 * len(ns)), 'black')
for r, n in enumerate(ns):
    for c, v in enumerate(['avant', 'apres']):
        im = Image.open(f'captures/{n}-{h}h-{suf}-{v}.jpg').resize((550, 350))
        d = ImageDraw.Draw(im); d.rectangle([0, 0, 130, 14], fill='black'); d.text((3, 2), n + ' ' + v, fill='white')
        sheet.paste(im, (c * 550, r * 350))
sheet.save(out)
