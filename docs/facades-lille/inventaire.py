import json,math,re
from PIL import Image,ImageDraw
P='../pilote-lille/';D='F:/VICE-WORLD/public/data/boulogne/'
rows=json.load(open(P+'facades.json',encoding='utf8'))
S={s:json.load(open(D+s+'.json',encoding='utf8'))['buildings'] for s in ('1203_14141','1204_14141')}
A={s:json.load(open(D+s+'.bati.json',encoding='utf8')) for s in S}
sur={('1203_14141',878):('A','23'),('1204_14141',161):('A','22'),('1204_14141',184):('A','22, 9, 18'),('1204_14141',194):('A','22'),('1204_14141',196):('A','22'),
     ('1203_14141',276):('B','23'),('1203_14141',867):('B','23')}
teinte={('1203_14141',i) for i in (282,283,288,289,866,867,888,889)}|{('1204_14141',26),('1204_14141',27)}
B={}
for r in rows: B.setdefault((r['secteur'],r['batiment']),[]).append(r)
B.setdefault(('1204_14141',184),[])
out=['# Inventaire des bâtiments de la rue de Lille','',
'A = reconnu sur photo ; B = enseigne reconnue, façade peu visible ; C = vu dans l’axe, attribution à quelques mètres près ; D = non vérifié.',
'Position en mètres du jeu. Étages et matériaux « IGN » = fichiers fonciers, non vérifiés sur place. Fenêtres, portes, stores : à relever par lot (non documentés ici).','',
'| Bâtiment | N° | Côté | Position x / z | Largeur sur rue (m) | Hauteur (m) | Étages IGN | Commerce OSM | Photos | Confiance |','|---|---|---|---|---|---|---|---|---|---|']
for k,v in sorted(B.items(),key=lambda kv:int(re.match(r'\d+',kv[1][0]['numero']).group()) if kv[1] else 999):
    s,i=k;b=S[s][i];r=[(b['ring'][n]/10,b['ring'][n+1]/10) for n in range(0,len(b['ring']),2)]
    x=sum(p[0] for p in r)/len(r);z=sum(p[1] for p in r)/len(r)
    if v:
        ax,az=v[0]['x'],v[0]['z']
        def d(e):
            (px,pz),(qx,qz)=e;dx,dz=qx-px,qz-pz;t=max(0,min(1,((ax-px)*dx+(az-pz)*dz)/(dx*dx+dz*dz or 1)));return math.hypot(ax-px-dx*t,az-pz-dz*t)
        larg=round(math.dist(*min(zip(r,r[1:]+r[:1]),key=d)),1)
    else: larg='à mesurer'
    conf,ph=sur.get(k,('C','3, 10') if k in teinte else ('D',''))
    out.append(f"| {s}/{i} | {', '.join(a['numero'] for a in v) or 'inconnu'} | {v[0]['cote'] if v else 'nord-ouest'} | {x:.0f} / {z:.0f} | {larg} | {b['h']} | {A[s][i]['etages'] or 'inconnu'} | {', '.join(sorted({c for a in v for c in a['commerces_osm']}))} | {ph} | {conf} |")
open('INVENTAIRE.md','w',encoding='utf8').write('\n'.join(out)+'\n')
print(len(B),'batiments')
im=lambda n:Image.open(f'{P}photos/{n}.jpg').convert('RGB')
cr=[('196 : enduit blanc',im('22').crop((165,200,350,1000))),('194 : moellons gris',im('22').crop((0,20,200,1000))),('184 : pierre, vu de la rue (22)',im('22').crop((335,430,530,950))),('184 ? autre face (9)',im('09'))]
H=900;t=[(n,c.resize((round(c.width*H/c.height),H))) for n,c in cr]
sh=Image.new('RGB',(sum(c.width+10 for _,c in t),H+24),'white');x=0
for n,c in t: sh.paste(c,(x,24));ImageDraw.Draw(sh).text((x+4,6),n,fill='black');x+=c.width+10
sh.save('lot1-references.jpg',quality=88)
