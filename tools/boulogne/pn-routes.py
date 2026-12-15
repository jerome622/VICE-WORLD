# python tools/boulogne/pn-routes.py : ajoute à chaque passage à niveau de rails-actuel.json la route qui le croise (rx, rz = direction unitaire ; w = largeur de chaussée en m),
# d'après les routes IGN (BD TOPO) des secteurs, et le type de barrière (bar) et la présence de feux (feu) d'après les étiquettes OpenStreetMap. Sans route à moins de 12 m : champs absents. Relançable sans risque (recalcule tout).
import json,math,os
D=os.path.join(os.path.dirname(__file__),'../../public/data/boulogne/')
a=json.load(open(D+'rails-actuel.json',encoding='utf-8'))
m=json.load(open(D+'manifest.json',encoding='utf-8'))
tiles={(t['x'],t['z']):t['id'] for t in m['tiles']}
cache={}
osm={e['id']:e.get('tags',{}) for e in json.load(open(os.path.join(os.path.dirname(__file__),'rails-osm.json'),encoding='utf-8'))['elements'] if e['type']=='node'}
def roads(x,z):
    k=(math.floor((x+3250)/500)*500-3250, math.floor((z+3250)/500)*500-3250)
    if k not in tiles: return []
    if k not in cache: cache[k]=json.load(open(D+tiles[k]+'.json',encoding='utf-8'))['roads']
    return cache[k]
def voisins(x,z): # routes du secteur et des 8 secteurs voisins
    return [r for dx in(-500,0,500) for dz in(-500,0,500) for r in roads(x+dx,z+dz)]
n=0
for p in a['pn']:
    for k in('rx','rz','w','bar','feu'): p.pop(k,None)
    t=osm.get(p['id'],{})
    if t.get('crossing:barrier'): p['bar']=t['crossing:barrier']
    if t.get('crossing:light')=='yes': p['feu']=1
    best=None
    for r in voisins(p['x'],p['z']):
        if r.get('level',0)!=0 or r['kind'] in ('Chemin','Sentier','Escalier','Piste cyclable'): pass
        pts=r['pts']
        for i in range(0,len(pts)-3,3):
            ax,az,bx,bz=pts[i]/10,pts[i+2]/10,pts[i+3]/10,pts[i+5]/10
            dx,dz=bx-ax,bz-az; L2=dx*dx+dz*dz
            if L2<1e-6: continue
            t=max(0,min(1,((p['x']-ax)*dx+(p['z']-az)*dz)/L2)); d=math.hypot(ax+dx*t-p['x'],az+dz*t-p['z'])
            if d<12 and (best is None or d<best[0]): best=(d,dx/math.sqrt(L2),dz/math.sqrt(L2),r['w'],r['kind'])
    if best: p['rx'],p['rz'],p['w']=round(best[1],3),round(best[2],3),round(float(best[3]),1); n+=1
json.dump(a,open(D+'rails-actuel.json','w',encoding='utf-8'),separators=(',',':'),ensure_ascii=False)
print(n,'passages à niveau sur',len(a['pn']),'avec route trouvée')
for p in a['pn']: print(p['id'],round(p['x']),round(p['z']),p.get('rx'),p.get('w'),p.get('bar'),p.get('feu'))
