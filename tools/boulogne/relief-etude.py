# python tools/boulogne/relief-etude.py : profils route IGN / relief du jeu / relief laser aux décalages > 4 m du pilote.
# Étude seule : ne modifie aucune donnée du jeu. Écrit dans docs/sols-v4/relief (nouveaux fichiers).
import json,math,struct,urllib.request
from PIL import Image,ImageDraw
D='public/data/boulogne/'; OUT='docs/sols-v4/relief/'
o=json.load(open(D+'manifest.json'))['origin']
def height(s,x,z):
    n=s['size']//s['step']+1; u=max(0,min(n-1.001,(x-s['x'])/s['step'])); v=max(0,min(n-1.001,(z-s['z'])/s['step'])); i,j=int(u),int(v); a,b=u-i,v-j
    h=lambda c,r:s['heights'][r*n+c]/10
    return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
places=[]
for sid in ('1203_14141','1204_14141','1202_14141','1200_14141','1201_14140','1201_14142'):
    s=json.load(open(D+sid+'.json'))
    for k,r in enumerate(s['roads']):
        pts=[r['pts'][i:i+3] for i in range(0,len(r['pts']),3)]
        for a,b in zip(pts,pts[1:]):
            for f in range(5):
                x,y,z=(a[c]+(b[c]-a[c])*f/5 for c in range(3))
                gap=y/10-height(s,x,z)
                if abs(gap)>4 and r['level']>=0:
                    near=[p for p in places if math.hypot(p['x']-x/10,p['z']-z/10)<40]
                    if not near: places.append({'sid':sid,'k':k,'x':x/10,'z':z/10,'gap':gap,'level':r['level'],'kind':r['kind']})
                    elif abs(gap)>abs(near[0]['gap']): near[0].update(sid=sid,k=k,x=x/10,z=z/10,gap=gap,level=r['level'],kind=r['kind'])
def lidar(layer,E0,N0,E1,N1):
    w,h=int(E1-E0),int(N1-N0)
    u=f'https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=IGNF_LIDAR-HD_{layer}_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93&STYLES=&CRS=EPSG:2154&BBOX={E0},{N0},{E1},{N1}&WIDTH={w}&HEIGHT={h}&FORMAT=image/x-bil;bits=32'
    b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'vice-world-import'}),timeout=90).read()
    assert len(b)==w*h*4,b[:200]
    grid=struct.unpack(f'<{w*h}f',b)
    def at(E,N):
        v=grid[min(h-1,max(0,int(N1-N)))*w+min(w-1,max(0,int(E-E0)))]
        return v if -50<v<500 else None
    return at
print(len(places),'lieux')
report=[]
for n,p in enumerate(places):
    s=json.load(open(D+p['sid']+'.json')); r=s['roads'][p['k']]
    pts=[r['pts'][i:i+3] for i in range(0,len(r['pts']),3)]
    es=[o['e']+q[0]/10 for q in pts]; ns=[o['n']-q[2]/10 for q in pts]
    box=(math.floor(min(es))-2,math.floor(min(ns))-2,math.ceil(max(es))+2,math.ceil(max(ns))+2)
    ground,surface=lidar('MNT',*box),lidar('MNS',*box)
    line=[]; d=0
    for a,b in zip(pts,pts[1:]):
        l=math.hypot(b[0]-a[0],b[2]-a[2])/10; m=max(1,int(l/3))
        for f in range(m):
            x,y,z=(a[c]+(b[c]-a[c])*f/m for c in range(3))
            E,N=o['e']+x/10,o['n']-z/10
            line.append([d+l*f/m,y/10,height(s,x,z),ground(E,N),surface(E,N)])
        d+=l
    values=[v for q in line for v in q[1:] if v is not None]; lo,hi=min(values)-1,max(values)+1
    im=Image.new('RGB',(900,360),'white'); g=ImageDraw.Draw(im)
    for c,color in ((1,'red'),(2,'green'),(3,'blue'),(4,'gray')):
        q=[(30+840*v[0]/(d or 1),330-300*(v[c]-lo)/(hi-lo)) for v in line if v[c] is not None]
        if len(q)>1: g.line(q,fill=color,width=2)
    g.text((10,5),f"lieu {n+1}  x={p['x']:.0f} z={p['z']:.0f}  niveau {p['level']}  ecart {p['gap']:+.1f} m   rouge=route IGN  vert=sol du jeu  bleu=sol laser  gris=surface laser   {lo:.0f} a {hi:.0f} m, longueur {d:.0f} m",fill='black')
    im.save(OUT+f'profil-{n+1}.png')
    diff=lambda c:max((abs(q[1]-q[c]) for q in line if q[c] is not None),default=None)
    report.append({**p,'max_jeu':diff(2),'max_sol_laser':diff(3),'max_surface_laser':diff(4)})
    print(n+1,{k:(round(v,1) if isinstance(v,float) else v) for k,v in report[-1].items()})
json.dump(report,open(OUT+'etude.json','x'),indent=1)
