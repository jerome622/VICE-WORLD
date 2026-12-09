# python rues-photos.py : pour chaque rue, les photos Panoramax les plus proches (CC), téléchargées dans photos/
import json, math, urllib.request
exec(open('panoramax.py', encoding='utf8').read().split("x, z, nom")[0])
get = lambda u: json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'recherche-sols'}), timeout=60))
items = {}
for i in range(4):
    for j in range(4):
        (a, b), (c, d) = wgs(560 + i * 90, -60 + j * 80 + 80), wgs(560 + i * 90 + 90, -60 + j * 80)
        for f in get(f'https://api.panoramax.xyz/api/search?bbox={a:.6f},{b:.6f},{c:.6f},{d:.6f}&limit=1000')['features']: items[f['id']] = f
print(len(items), 'photos dans la Haute-Ville')
STREETS = {'saintjean': (649, -42), 'saintmartin': (823, 132), 'oratoire': (790, 90), 'providence': (650, -20), 'chateau': (864, 40), 'cloitre': (729, -54), 'resistance': (690, 200), 'guyale': (660, 125), 'aumont': (740, 200), 'bouillon': (690, 100), 'puits': (800, 40), 'lillehaut': (820, -42)}
for nom, (x, z) in STREETS.items():
    lon, lat = wgs(x, z)
    dist = lambda f: math.hypot((f['geometry']['coordinates'][0] - lon) * 70400, (f['geometry']['coordinates'][1] - lat) * 111200)
    best = sorted(items.values(), key=dist)[:1]
    for f in best:
        p, a = f['properties'], f['assets']
        urllib.request.urlretrieve((a.get('sd') or a.get('hd'))['href'], f'photos/{nom}.jpg')
        print(nom, round(dist(f)), 'm', f['id'], p.get('datetime', '')[:10], p.get('view:azimuth'), p.get('license'), [x.get('name') for x in f.get('providers', p.get('providers', []))])
