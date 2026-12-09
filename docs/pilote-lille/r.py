import json,re,urllib.parse
d=json.load(open('commons.json',encoding='utf8'))['query']['pages']
keep=[p for p in d.values() if re.search(r'Boulogne|Fontaine boulogne|Vieux centre',p['title']) and re.search(r'\.(jpe?g)$',p['title'],re.I)]
keep.sort(key=lambda p:p['title'])
rue={1,2,3,4,10,11,19,20,22,23,24,28};hors={25,27}
vue={1:'enfilade vers le dôme (NE)',2:'enfilade vers le sud-ouest, commerces',3:'enfilade NE, côté nord-ouest bien visible',4:'enfilade vers le dôme, partie haute',10:'enfilade NE, les deux côtés',11:'enfilade NE',19:'vers le sud-ouest et le palais',20:'vers le bas de la rue, partie haute',22:'La Petite Auberge, Le Délice du Palais',23:'pharmacie, La Poivrière, Minirêves',24:'enfilade vers le dôme',28:'enfilade vers le dôme'}
out=['# Sources photo (Wikimedia Commons, consultées le 08/12/2026)','','Panoramax : 279 photos dans la zone élargie, **0 à moins de 20 m de la rue**.','',
 '| N° | Page source | Auteur | Licence | Date | Contenu | Usage |','|---|---|---|---|---|---|---|']
for n,p in enumerate(keep,1):
    m=p['imageinfo'][0]['extmetadata'];g=lambda k:re.sub('<[^>]+>','',m.get(k,{}).get('value','')).strip().replace('\n',' ').replace('|','/')
    u='https://commons.wikimedia.org/wiki/'+urllib.parse.quote(p['title'].replace(' ','_'))
    use='rue : référence' if n in rue else 'hors sujet, non validée' if n in hors else 'basilique ou fontaine, pas les commerces'
    out.append(f"| {n} | [page]({u}) | {g('Artist') or 'non indiqué'} | {g('LicenseShortName')} | {g('DateTimeOriginal')[:24] or 'inconnue'} | {vue.get(n,p['title'][5:60])} | {use} |")
open('SOURCES.md','x',encoding='utf8').write('\n'.join(out)+'\n')
r=json.load(open('facades.json',encoding='utf8'))
out=['# Périmètre : les 60 numéros officiels (Base Adresse Nationale)','','Bâtiment = secteur/rang dans les données du jeu (le plus proche du point d’adresse : association **estimée**).','Commerces = OpenStreetMap, non vérifiés sur place.','','| N° | Côté | Bâtiment | Écart (m) | Hauteur (m) | Étages IGN | Commerce OSM |','|---|---|---|---|---|---|---|']
out+=[f"| {x['numero']} | {x['cote']} | {x['secteur']}/{x['batiment']} | {x['distance_m']} | {x['hauteur_m']} | {x['etages'] or 'inconnu'} | {', '.join(x['commerces_osm'])} |" for x in r]
open('PERIMETRE.md','x',encoding='utf8').write('\n'.join(out)+'\n')
print(len(r),'numeros',len({(x['secteur'],x['batiment']) for x in r}),'batiments')
