# python tools/boulogne/rails-quais-mobilier.py : étiquettes de mobilier des quais OSM (bench, lit, shelter, bin) -> public/data/boulogne/rails-quais-mobilier.json
# Seuls les quais qui portent l'étiquette reçoivent le mobilier correspondant : un quai sans étiquette = inconnu, pas « vide ».
import json
o = json.load(open('tools/boulogne/rails-osm.json', encoding='utf-8'))
out = []
for e in o['elements']:
    if e['type'] == 'way' and e['tags'].get('railway') == 'platform':
        t = e['tags']; m = {k: t[k] == 'yes' for k in ('bench', 'lit', 'shelter', 'bin') if k in t}
        if any(m.values()): out.append({'id': e['id'], **m})
json.dump(out, open('public/data/boulogne/rails-quais-mobilier.json', 'w'))
print(out)
