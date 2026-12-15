# python tools/boulogne/rails-ouvrages.py : écrit public/data/boulogne/rails-ouvrages.json = murs de soutènement IGN (BD TOPO, construction_lineaire) à moins de 20 m d'une voie du réseau actuel.
# Entrée : tools/boulogne/ouvrages-ign.json (requête WFS IGN par secteur contenant des voies, 15/12/2026). La hauteur des murs n'est pas fournie par l'IGN : le jeu la déduit du relief.
import json,math,os
H=os.path.dirname(__file__); D=H+'/../../public/data/boulogne/'
o=json.load(open(H+'/ouvrages-ign.json',encoding='utf-8')); a=json.load(open(D+'rails-actuel.json',encoding='utf-8'))
pts=[(v['pts'][i],v['pts'][i+1]) for v in a['voies'] for i in range(0,len(v['pts']),2)]
murs=[]
for f in o['lineaire']:
    if f['nature']!='Mur de soutènement': continue
    c=f['geom']['coordinates']; c=c if f['geom']['type']=='LineString' else c[0]
    p=[(round(q[0]-601250,2),round(7070750-q[1],2)) for q in c]
    if min(math.hypot(x-a_,z-b_) for x,z in p for a_,b_ in pts)<20: murs.append({'id':f['id'],'pts':[v for q in p for v in q]})
json.dump({'murs':murs},open(D+'rails-ouvrages.json','w',encoding='utf-8'),separators=(',',':'))
print(len(murs),'mur(s) de soutènement près des voies')
