# python tools/boulogne/aiguillages-analyse.py — classe les aiguillages OSM du réseau actuel d'après la géométrie des voies (OSM ne donne ni type ni côté).
import json,math,collections,sys
B='F:/VICE-WORLD/public/data/boulogne/'
a=json.load(open(B+'rails-actuel.json',encoding='utf-8'))
voies={v['id']:v for v in a['voies']}
nodepos={}; 
for v in a['voies']:
    for n,i in zip(v['ns'],range(0,len(v['pts']),2)): nodepos[n]=(v['pts'][i],v['pts'][i+1])
def dirs_at(nid):
    out=[]
    for v in a['voies']:
        p=v['pts']; ns=v['ns']
        for k,n in enumerate(ns):
            if n!=nid: continue
            x0,z0=p[2*k],p[2*k+1]
            for step in (-1,1):
                j=k; d=0; 
                while 0<=j+step<len(ns) and d<12:
                    j+=step; d=math.hypot(p[2*j]-x0,p[2*j+1]-z0)
                if j!=k and d>1: out.append({'voie':v['id'],'ang':math.degrees(math.atan2(p[2*j+1]-z0,p[2*j]-x0)),'len':d,'bout':(k==0 and step==-1) or (k==len(ns)-1 and step==1)})
    # retire les « directions » inexistantes aux extrémités de voie : (j==k géré)
    return [d for d in out]
def norm(x): return (x+180)%360-180
def classer(sw):
    # aiguillage OSM : nœud avec railway=switch ; a['aig'] porte id, x, z ; on retrouve le nœud par son id
    d=dirs_at(sw['id'])
    n=len(d)
    info={'id':sw['id'],'x':sw['x'],'z':sw['z'],'branches':n,'voies':sorted({e['voie'] for e in d})}
    if n==3:
        best=None
        for i in range(3):
            j,k=[m for m in range(3) if m!=i]
            sep=abs(norm(d[j]['ang']-d[k]['ang']))
            opp=min(abs(norm(d[i]['ang']-d[j]['ang'])),abs(norm(d[i]['ang']-d[k]['ang'])))
            if best is None or sep<best[0]: best=(sep,i,j,k,opp)
        sep,i,j,k,opp=best
        # entrée = i ; voie directe = la branche la plus alignée avec l'opposé de l'entrée
        dev=lambda m:abs(norm(d[m]['ang']-d[i]['ang']-180))
        dr,dv=(j,k) if dev(j)<=dev(k) else (k,j)
        cote=norm(d[dv]['ang']-d[dr]['ang']); 
        info.update(type='aiguillage simple (3 branches)',angle=round(abs(cote),1),entree=d[i]['voie'],directe=d[dr]['voie'],devie=d[dv]['voie'],cote='gauche' if (cote>0)==False else 'droite',ecart_entree=round(opp,0),coherent=opp>100 and sep<70)
    elif n==4:
        ang=sorted(e['ang'] for e in d)
        # 2 droites qui se croisent ?
        pairs=[(i,j) for i in range(4) for j in range(i+1,4) if abs(abs(norm(d[i]['ang']-d[j]['ang']))-180)<25]
        info.update(type='croisement / traversée-jonction (4 branches)' if len(pairs)>=2 else 'appareil complexe (4 branches)',coherent=len(pairs)>=2)
    elif n==2:
        e=abs(norm(d[0]['ang']-d[1]['ang']))
        info.update(type='nœud à 2 branches (aiguille non reconstituable)',angle=round(180-e,1),coherent=True)
    elif n==1: info.update(type='extrémité de voie (aiguille isolée)',coherent=True)
    else: info.update(type=f'appareil complexe ({n} branches)',coherent=False)
    return info
res=[classer(s) for s in a['aig']]
# paires proches de nœuds à 3 branches = liaison probable
if __name__=='__main__':
    print(collections.Counter(r['type'] for r in res))
    print(collections.Counter(r['branches'] for r in res))
    c3=[r for r in res if r['branches']==3]
    print('simples incohérents',[ (r['id'],r['angle'],r['ecart_entree']) for r in c3 if not r['coherent']])
    print('angles simples',sorted(r['angle'] for r in c3))
    json.dump(res,open('F:/VICE-WORLD-tests/aig-analyse.json','w',encoding='utf-8'),ensure_ascii=False)
