# python panoramax.py x z nom : photos libres Panoramax prises à moins de 15 m du point (coordonnées du jeu)
import sys, json, math, urllib.request, os
def wgs(x, z):  # Lambert 93 -> WGS84
    E, N = 601250 + x, 7070750 - z
    a, e = 6378137, 0.0818191910428158
    def L(p): return math.log(math.tan(math.pi / 4 + p / 2) * ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2))
    def NN(p): return a / math.sqrt(1 - (e * math.sin(p)) ** 2)
    p0, p1, p2 = map(math.radians, (46.5, 44, 49))
    n = math.log(NN(p2) * math.cos(p2) / (NN(p1) * math.cos(p1))) / (L(p1) - L(p2))
    C = NN(p1) * math.cos(p1) / n * math.exp(n * L(p1))
    xs, ys = 700000, 6600000 + C * math.exp(-n * L(p0))
    R, g = math.hypot(E - xs, N - ys), math.atan((E - xs) / (ys - N))
    lon = math.radians(3) + g / n
    li = -math.log(R / C) / n
    p = 2 * math.atan(math.exp(li)) - math.pi / 2
    for _ in range(8): p = 2 * math.atan(((1 + e * math.sin(p)) / (1 - e * math.sin(p))) ** (e / 2) * math.exp(li)) - math.pi / 2
    return math.degrees(lon), math.degrees(p)
x, z, nom = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
lon, lat = wgs(x, z)
d = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0002
url = f'https://api.panoramax.xyz/api/search?bbox={lon-d*1.5:.6f},{lat-d:.6f},{lon+d*1.5:.6f},{lat+d:.6f}&limit=30'
r = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'recherche-sols'}), timeout=30))
items = r.get('features', [])
print(nom, round(lat, 6), round(lon, 6), len(items), 'photos')
seen = set()
for f in sorted(items, key=lambda f: math.dist(f['geometry']['coordinates'], (lon, lat))):
    p = f['properties']
    if f.get('collection') in seen: continue
    seen.add(f.get('collection'))
    out = f'photos/{nom}-{len(seen)}.jpg'
    a = f['assets']
    urllib.request.urlretrieve((a.get('sd') or a.get('hd'))['href'], out)
    print(out, f['id'], p.get('datetime', '')[:10], p.get('view:azimuth'), p.get('license'), [x.get('name') for x in f.get('providers', p.get('providers', []))])
    if len(seen) == 3: break
