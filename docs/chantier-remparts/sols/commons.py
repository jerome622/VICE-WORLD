# python commons.py : photos Wikimedia Commons géolocalisées près de chaque rue (liste seulement)
import json, math, urllib.request, urllib.parse
exec(open('panoramax.py', encoding='utf8').read().split("x, z, nom")[0])
get = lambda p: json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?format=json&' + urllib.parse.urlencode(p), headers={'User-Agent': 'recherche-sols/1.0'}), timeout=40))
seen = {}
for x, z in [(649, -42), (650, -20), (729, -54), (790, 90), (823, 132), (864, 40), (690, 200), (660, 125), (740, 200), (690, 100), (800, 40), (700, 60)]:
    lon, lat = wgs(x, z)
    for f in get({'action': 'query', 'list': 'geosearch', 'gscoord': f'{lat}|{lon}', 'gsradius': 60, 'gsnamespace': 6, 'gslimit': 60})['query']['geosearch']:
        seen[f['title']] = (x, z, round(f['dist']))
for t, v in sorted(seen.items()): print(v, t[5:])
