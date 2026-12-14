import json,collections
B='F:/VICE-WORLD/public/data/boulogne/'
inc=json.load(open(B+'rails-incertain.json',encoding='utf-8'))['voies']
act=json.load(open(B+'rails-actuel.json',encoding='utf-8'))['voies']
his=json.load(open(B+'rails-historique.json',encoding='utf-8'))['voies']
nA={n for v in act for n in v['ns']}; nH={n for v in his for n in v['ns']}
cnt=collections.Counter(n for v in inc for n in v['ns'])
ext=[(v['id'],n) for v in inc for n in (v['ns'][0],v['ns'][-1])]
liees_act=sorted({v['id'] for v in inc if nA&set(v['ns'])})
liees_his=sorted({v['id'] for v in inc if nH&set(v['ns'])})
libres=[(i,n) for i,n in ext if cnt[n]==1 and n not in nA and n not in nH]
# groupes connexes des 51 voies
par={}
def f(a):
    while par.setdefault(a,a)!=a: par[a]=par[par[a]]; a=par[a]
    return a
for v in inc:
    for n in v['ns']: par[f(n)]=f(v['ns'][0])
g=collections.Counter(f(v['ns'][0]) for v in inc)
print('voies :',len(inc),'| groupes connexes :',sorted(g.values(),reverse=True))
print('noeuds communs avec le réseau actuel :',len(nA&{n for v in inc for n in v['ns']}),'voies concernées',len(liees_act),liees_act)
print('noeuds communs avec les anciennes emprises :',len(nH&{n for v in inc for n in v['ns']}),liees_his)
print('extrémités libres (ni jonction, ni réseau) :',len(libres))
tun=[v for v in inc if v['t']]
for v in tun: print('tunnel',v['id'],'extrémités reliées à',[ (n in nA, cnt[n]) for n in (v['ns'][0],v['ns'][-1])])
