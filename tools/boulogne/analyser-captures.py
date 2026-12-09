# python tools/boulogne/analyser-captures.py — cherche dans les captures les vues noires, vides ou trouées,
# écrit docs/CONTROLE-VISUEL.md et des planches de toutes les vues (F:/VICE-WORLD-tests/p8/planches).
import json, os
from PIL import Image, ImageDraw, ImageStat

root = os.path.join(os.path.dirname(__file__), '..', '..')
shots, sheets = 'F:/VICE-WORLD-tests/p8/secteurs', 'F:/VICE-WORLD-tests/p8/planches'
os.makedirs(sheets, exist_ok=True)
load = lambda p: json.load(open(os.path.join(root, p), encoding='utf-8'))
done, manifest = load('docs/CONTROLE-VISUEL.json'), load('public/data/boulogne/manifest.json')
issues, images = {}, 0
for tile in manifest['tiles']:
    i = tile['id']
    found = []
    if i not in done:
        issues[i] = ['non visité']
        continue
    eau = load(f'public/data/boulogne/{i}.eau.json')
    for view in ('air', 'sol'):
        info = done[i][view]
        images += 1
        small = Image.open(f'{shots}/{i}-{view}.jpg').convert('RGB').resize((160, 90))
        pixels = list(small.getdata())
        dark = sum(1 for p in pixels if max(p) < 28) / len(pixels)
        if dark > 0.25:
            found.append(f'{view} : {dark:.0%} de noir')
        if max(ImageStat.Stat(small).stddev) < 6:
            found.append(f'{view} : image uniforme')
        if info['nonPrets']:
            found.append(f'{view} : secteurs non dessinés à temps {info["nonPrets"]}')
        # trou : en vue aérienne, du bleu mer au centre d'un secteur qui n'a pas d'eau
        if view == 'air' and not eau['water']:
            centre = list(small.crop((55, 20, 105, 70)).getdata())
            blue = sum(1 for r, g, b in centre if b > r + 45 and b > g + 12) / len(centre)
            if blue > 0.03:
                found.append(f'air : {blue:.0%} de bleu sans eau connue (trou possible)')
    if done[i]['erreurs']:
        found.append(f'{done[i]["erreurs"]} erreur(s) JavaScript')
    if found:
        issues[i] = found

ids = sorted(done)
for view in ('air', 'sol'):
    for k in range(0, len(ids), 40):
        sheet = Image.new('RGB', (1920, 1728), 'black')
        for n, i in enumerate(ids[k:k + 40]):
            x, y = (n % 5) * 384, (n // 5) * 216
            sheet.paste(Image.open(f'{shots}/{i}-{view}.jpg').convert('RGB').resize((384, 216)), (x, y))
            d = ImageDraw.Draw(sheet)
            d.rectangle([x, y, x + 78, y + 12], fill='black')
            d.text((x + 2, y + 1), i, fill='red' if i in issues else 'white')
        sheet.save(f'{sheets}/{view}-{k // 40}.jpg', quality=80)

lines = ['# Contrôle visuel automatique des secteurs', '',
         f'Secteurs visités : {len(done)} / {len(manifest["tiles"])} ({images} captures : une aérienne et une au sol par secteur).',
         'Détection automatique : image noire ou uniforme, secteur non dessiné, trou probable, erreur JavaScript.',
         'Raccords de relief, bâtiments sans géométrie et objets flottants : voir `CONTROLE-DONNEES.json` (calcul, pas image).',
         f'Secteurs signalés : {len(issues)}.', '']
lines += [f'- `{i}` : ' + ' ; '.join(v) for i, v in issues.items()]
open(os.path.join(root, 'docs/CONTROLE-VISUEL.md'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print(len(done), 'visités,', len(issues), 'signalés')
for i, v in list(issues.items())[:40]:
    print(i, v)
