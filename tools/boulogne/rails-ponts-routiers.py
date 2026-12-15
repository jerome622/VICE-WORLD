# python tools/boulogne/rails-ponts-routiers.py : routes en pont (OSM bridge, level > 0) à moins de 25 m d'une voie du réseau actuel qui n'est pas elle-même sur un pont
# -> public/data/boulogne/rails-ponts-routiers.json (x, y, z en mètres du jeu). Le jeu dessine ces routes comme une surface plate ; rails.ts y ajoute épaisseur, garde-corps et culées.
import json, glob, os, math
D = 'public/data/boulogne/'
a = json.load(open(D + 'rails-actuel.json'))
pts = [(v['pts'][i], v['pts'][i + 1]) for v in a['voies'] if not v['b'] and not v['tn'] for i in range(0, len(v['pts']), 2)]
# style du garde-corps d'après Street View (15/12/2026) : (x, z, style, vérifié). Défaut : métal, NON vérifié (2 sites sans Street View exploitable).
STYLES = [(290, -2300, 'blanc', 1), (-12, 2404, 'metal', 1), (410, -141, 'pierre', 1), (554, -3335, 'metal', 0), (1370, -5688, 'metal', 1), (1989, 5155, 'beton', 1),
          (2592, 5779, 'metal', 0), (4112, -6538, 'metal', 1), (4830, -7343, 'metal', 1), (6211, -8127, 'metal', 1)]
def style(x, z):
    for a, b, st, ok in STYLES:
        if math.hypot(x - a, z - b) < 120: return st, ok
    return 'metal', 0
out = []
for f in sorted(glob.glob(D + '*_*.json')):
    b = os.path.basename(f)
    if b.count('.') != 1: continue
    for r in json.load(open(f))['roads']:
        if r['level'] <= 0: continue
        p = [v / 10 for v in r['pts']]; xs, zs = p[0::3], p[2::3]
        if not any(math.hypot(x - qx, z - qz) < 25 for x, z in zip(xs, zs) for qx, qz in pts if abs(x - qx) < 25 and abs(z - qz) < 25): continue
        st, ok = style(xs[len(xs) // 2], zs[len(zs) // 2]); out.append({'tile': b[:-5], 'style': st, 'verifie': ok, 'w': r['w'], 'kind': r['kind'], 'franchit': ('ruisseau' if math.hypot(xs[len(xs) // 2] - 2592, zs[len(zs) // 2] - 5779) < 60 else 'voie'), 'level': r['level'], 'pts': [round(v, 2) for v in p]})
        print(b[:-5], r['kind'], 'w', r['w'], 'level', r['level'], len(p) // 3, 'pts', 'y', round(min(p[1::3]), 1), '-', round(max(p[1::3]), 1), 'x', round(xs[0]), 'z', round(zs[0]))
json.dump(out, open(D + 'rails-ponts-routiers.json', 'w'), separators=(',', ':'))
print(len(out), 'routes en pont près des voies')
