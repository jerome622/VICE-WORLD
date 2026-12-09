# python planche.py sortie.jpg img1 img2 ... : planche 2 colonnes, 640x360 par image, avec légende
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
cols = 2; w, h = 640, 360
rows = (len(files) + cols - 1) // cols
P = Image.new('RGB', (cols * w, rows * h))
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((w, h))
    d = ImageDraw.Draw(im); d.rectangle((0, 0, w, 16), fill=(0, 0, 0)); d.text((3, 2), f.split('/')[-1][:80], fill=(255, 255, 0))
    P.paste(im, ((i % cols) * w, (i // cols) * h))
P.save(out, quality=80)
