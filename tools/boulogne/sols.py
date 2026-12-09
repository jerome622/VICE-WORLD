# python tools/boulogne/sols.py <secteur…> : nature du sol d'après la photo aérienne IGN (BD ORTHO) et OpenStreetMap.
# Écrit <id>.sol.png (0,5 m par point, couleurs par matière) et sols.json (rues pavées). La photo n'est pas affichée en jeu.
import json,sys,io,math,random,time,os,urllib.request,urllib.parse
from PIL import Image,ImageDraw,ImageFilter
D=os.path.join(os.path.dirname(__file__),'../../public/data/boulogne/'); CACHE=os.path.join(os.path.dirname(__file__),'sols-cache/')
os.makedirs(CACHE,exist_ok=True)
load=lambda n:json.load(open(D+n+'.json',encoding='utf-8'))
o=load('manifest')['origin']; N=1000
CLASSES=['?','bitume','béton','dalles','pavés','gravier','terre','pelouse','boisé','sable']
COLORS=[(142,136,126),(94,91,86),(166,156,138),(188,174,150),(146,124,104),(172,154,126),(140,112,82),(112,134,66),(86,106,54),(214,196,146)]
SURF={'asphalt':1,'concrete':2,'concrete:plates':2,'paving_stones':3,'sett':4,'cobblestone':4,'unhewn_cobblestone':4,'gravel':5,'fine_gravel':5,'compacted':5,'pebblestone':5,'ground':6,'dirt':6,'earth':6,'grass':7,'sand':9}
def get(url,name,data=None):
    p=CACHE+name
    if not os.path.exists(p):
        b=urllib.request.urlopen(urllib.request.Request(url,data=data,headers={'User-Agent':'vice-world-import'}),timeout=180).read()
        open(p,'wb').write(b); time.sleep(1)
    return open(p,'rb').read()
def lambert93(lat,lon):
    a,e=6378137,0.0818191910428158; r=math.radians
    iso=lambda p:math.atanh(math.sin(p))-e*math.atanh(e*math.sin(p))
    m=lambda p:math.cos(p)/math.sqrt(1-(e*math.sin(p))**2)
    p1,p2,p0=r(44),r(49),r(46.5)
    n=math.log(m(p1)/m(p2))/(iso(p2)-iso(p1)); c=a*m(p1)*math.exp(n*iso(p1))/n
    R=c*math.exp(-n*iso(r(lat))); g=n*r(lon-3)
    return 700000+R*math.sin(g), 6600000+c*math.exp(-n*iso(p0))-R*math.cos(g)
Q='[out:json][timeout:150];(way["surface"](50.70,1.55,50.76,1.64);way["amenity"="parking"](50.70,1.55,50.76,1.64);way["landuse"](50.70,1.55,50.76,1.64);way["leisure"](50.70,1.55,50.76,1.64);way["place"="square"](50.70,1.55,50.76,1.64);way["highway"="pedestrian"](50.70,1.55,50.76,1.64););out tags geom;'
for server in ('https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'):
    try: osm=json.loads(get(server,'osm-surfaces.json',urllib.parse.urlencode({'data':Q}).encode()))['elements']; break
    except Exception as ex: print('OpenStreetMap',ex); os.path.exists(CACHE+'osm-surfaces.json') and os.remove(CACHE+'osm-surfaces.json')
ways=[(w.get('tags',{}),[lambert93(p['lat'],p['lon']) for p in w.get('geometry',[])]) for w in osm]
result=json.load(open(D+'sols.json')) if os.path.exists(D+'sols.json') else {}
for sid in sys.argv[1:]:
    i,j=map(int,sid.split('_')); e0,n0=i*500,j*500
    photo=Image.open(io.BytesIO(get(f'https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:2154&BBOX={e0},{n0},{e0+500},{n0+500}&WIDTH={N}&HEIGHT={N}&FORMAT=image/jpeg',sid+'.jpg'))).convert('RGB')
    def classify(c):
        r,g,b=c; s=r+g+b
        if 2*g-r-b>16 or (g>r and g>b+6): return 8 if s<230 else 7
        if s<150: return 0                      # ombre : décidée par le voisinage
        if r-b>42 and s>260: return 6
        if s<285: return 1
        return 2
    cls=Image.new('L',(N,N)); cls.putdata([classify(c) for c in photo.filter(ImageFilter.GaussianBlur(0.8)).getdata()])
    cls=cls.filter(ImageFilter.ModeFilter(7))
    wide=cls.filter(ImageFilter.ModeFilter(21))
    cls.putdata([w if v==0 else v for v,w in zip(cls.getdata(),wide.getdata())]); cls.putdata([v or 1 for v in cls.getdata()])
    # OpenStreetMap : une matière relevée sur place l'emporte sur la couleur de la photo
    d=ImageDraw.Draw(cls); px=lambda p:[((x-e0)*2,(n0+500-y)*2) for x,y in p]
    areas=[]
    for t,p in ways:
        if len(p)<3 or p[0]!=p[-1]: continue
        k=SURF.get(t.get('surface'))
        if not k: k=1 if t.get('amenity')=='parking' else 3 if t.get('place')=='square' or (t.get('highway')=='pedestrian') else 9 if t.get('leisure')=='beach_resort' else 0
        if k and not (t.get('highway') and t.get('area')!='yes' and t.get('highway')!='pedestrian'):
            poly=px(p); areas.append((abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(poly,poly[1:]))),k,poly))
    for _,k,poly in sorted(areas,key=lambda a:-a[0]): d.polygon(poly,fill=k)
    for t,p in ways:
        k=SURF.get(t.get('surface'))
        if k and t.get('highway') and p and (p[0]!=p[-1] or t.get('area')!='yes'):
            d.line(px(p),fill=k,width=10 if t['highway'] not in('footway','path','steps') else 4,joint='curve')
    # grain et joints, pour que chaque matière se reconnaisse de près
    random.seed(i*100000+j); data=list(cls.getdata())
    def shade(k,x,y):
        r,g,b=COLORS[k]; v=random.randint(-7,7)
        if k==4: v+=-24 if (x+(y//2)%2)%2==0 and y%2==0 else 6
        elif k==3 and (x%3==0 or y%3==0): v-=14
        elif k==2 and (x%12==0 or y%12==0): v-=12
        elif k in(5,6,7,8): v*=2
        return (r+v,g+v,b+v)
    out=Image.new('RGB',(N,N)); out.putdata([shade(k,n%N,n//N) for n,k in enumerate(data)])
    out.quantize(64,dither=Image.Dither.NONE).save(D+sid+'.sol.png',optimize=True)
    # rues pavées : le tronçon IGN le plus proche d'une rue OSM notée « sett » ou « cobblestone »
    stones=[q for t,p in ways if t.get('highway') and SURF.get(t.get('surface'))==4 for a,b in zip(p,p[1:]) for q in [(a[0]+(b[0]-a[0])*f/10-o['e'],o['n']-(a[1]+(b[1]-a[1])*f/10)) for f in range(11)]]
    paved=[]
    for k,road in enumerate(load(sid)['roads']):
        pts=[(road['pts'][a]/10,road['pts'][a+2]/10) for a in range(0,len(road['pts']),3)]
        mids=[((a[0]+b[0])/2,(a[1]+b[1])/2) for a,b in zip(pts,pts[1:])]
        if mids and sum(any(math.dist(m,s)<5 for s in stones) for m in mids)>len(mids)/2: paved.append(k)
    result[sid]={'paves':paved}
    share={CLASSES[k]:round(data.count(k)*100/len(data),1) for k in sorted(set(data))}
    print(sid,share,'rues pavées',len(paved))
json.dump(result,open(D+'sols.json','w'))
