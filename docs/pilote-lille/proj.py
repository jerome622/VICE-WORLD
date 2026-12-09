import json,math
from PIL import Image,ImageDraw
D='F:/VICE-WORLD/public/data/boulogne/'
S={s:json.load(open(D+s+'.json',encoding='utf8'))['buildings'] for s in ('1203_14141','1204_14141')}
A={s:json.load(open(D+s+'.bati.json',encoding='utf8')) for s in S}
front={(r['secteur'],r['batiment']):r['numero'] for r in json.load(open('facades.json',encoding='utf8'))}
front[('1204_14141',184)]='coin'
for p in json.load(open('poses.json')):
    if p['n'] not in('10','22'): continue
    im=Image.open(f"photos/{p['n']}.jpg").convert('RGB').resize((p['w'],p['h']));d=ImageDraw.Draw(im)
    y,pt=p['cap'],p['pente'];F=(-math.sin(y)*math.cos(pt),math.sin(pt),-math.cos(y)*math.cos(pt));R=(math.cos(y),0,-math.sin(y))
    U=(R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0])
    C=(p['x'],p['sol']+1.6,p['z']);dot=lambda a,b:sum(i*j for i,j in zip(a,b))
    def pr(x,Y,z):
        v=(x-C[0],Y-C[1],z-C[2]);k=dot(v,F)
        return None if k<1 else (p['w']/2+p['f']*dot(v,R)/k,p['h']/2-p['f']*dot(v,U)/k)
    for (s,i),num in front.items():
        b=S[s][i];r=[(b['ring'][k]/10,b['ring'][k+1]/10) for k in range(0,len(b['ring']),2)]
        # arête côté rue : milieu le plus proche de l'axe de la caméra
        cx,cz=sum(q[0] for q in r)/len(r),sum(q[1] for q in r)/len(r)
        if not 3<math.hypot(cx-C[0],cz-C[2])<55: continue
        ax=(-math.sin(y),-math.cos(y))
        lat=lambda q:abs((q[0]-C[0])*ax[1]-(q[1]-C[2])*ax[0])
        edges=[(a,c) for a,c in zip(r,r[1:]+r[:1]) if math.dist(a,c)>2.5]
        a,c=min(edges,key=lambda e:lat(((e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2)))
        base=b.get('base',p['sol']);Q=[pr(a[0],base,a[1]),pr(c[0],base,c[1]),pr(c[0],base+b['h'],c[1]),pr(a[0],base+b['h'],a[1])]
        if None in Q: continue
        col=['yellow','cyan','magenta','lime'][i%4];d.line(Q+Q[:1],fill=col,width=2)
        m=(sum(q[0] for q in Q)/4,sum(q[1] for q in Q)/4);t=f"{i} n{num}"
        d.rectangle((m[0]-2,m[1]-2,m[0]+7*len(t),m[1]+10),fill='black');d.text(m,t,fill=col)
    im.save(f"jeu/reperage-{p['n']}.jpg",quality=88)
