# python tools/boulogne/rails-auvents.py : cherche les bâtiments IGN qui recouvrent un quai (auvents de quai) -> public/data/boulogne/rails-auvents.json
# Retenus pour le dessin : usage « Indifférencié » ou « Annexe » ET au moins 70 % au-dessus d'un quai (les bâtiments de gare « Commercial et services » restent des bâtiments).
# Un bâtiment est listé si au moins 35 % de sa surface (échantillon en grille de 1,5 m) est au-dessus d'un quai OSM élargi de 3 m, et s'il n'est pas résidentiel.
import json, glob, math, os
D = 'public/data/boulogne/'
r = json.load(open(D + 'rails-actuel.json'))
quais = [q for q in r['quais'] if q['ferme']]
def dans(pts, x, z):
    c = False; n = len(pts) // 2
    for i in range(n):
        j = (i + 1) % n; xi, zi, xj, zj = pts[2*i], pts[2*i+1], pts[2*j], pts[2*j+1]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi: c = not c
    return c
def pres(pts, x, z, e):  # point dans le polygone, ou à moins de e mètres de l'un de ses côtés
    if dans(pts, x, z): return True
    n = len(pts) // 2
    for i in range(n - 1):
        ax, az, bx, bz = pts[2*i], pts[2*i+1], pts[2*i+2], pts[2*i+3]; dx, dz = bx - ax, bz - az
        t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx*dx + dz*dz or 1)))
        if math.hypot(x - ax - t*dx, z - az - t*dz) < e: return True
    return False
out = []
for f in sorted(glob.glob(D + '*_*.json')):
    b = os.path.basename(f)
    if b.count('.') != 1: continue
    t = json.load(open(f)); tid = b[:-5]
    for n, bd in enumerate(t['buildings']):
        ring = [v / 10 for v in bd['ring']]
        xs, zs = ring[0::2], ring[1::2]
        if not any(min(q['pts'][0::2]) - 5 < max(xs) and max(q['pts'][0::2]) + 5 > min(xs) and min(q['pts'][1::2]) - 5 < max(zs) and max(q['pts'][1::2]) + 5 > min(zs) for q in quais): continue
        tot = hit = 0; x = min(xs)
        while x < max(xs):
            z = min(zs)
            while z < max(zs):
                if dans(ring, x, z):
                    tot += 1
                    if any(pres(q['pts'], x, z, 3) for q in quais): hit += 1
                z += 1.5
            x += 1.5
        if tot and hit / tot >= 0.35:
            bt = json.load(open(D + tid + '.bati.json'))[n]
            print(tid, n, 'h', bd['h'], 'base', bd.get('base'), bt['usage'], '|', bt['nature'], 'part', round(hit / tot, 2), 'surf', round(tot * 2.25))
            if bt['usage'] in ('Indifférencié', 'Annexe') and hit / tot >= 0.7: out.append({'tile': tid, 'n': n, 'h': bd['h'], 'base': bd.get('base'), 'ring': ring, 'usage': bt['usage'], 'part': round(hit / tot, 2)})
json.dump(out, open(D + 'rails-auvents.json', 'w'))
print(len(out), 'auvents')
