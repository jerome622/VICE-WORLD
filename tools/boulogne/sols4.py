# python -W ignore tools/boulogne/sols2.py <secteur…> : sol dessiné d'après l'USAGE relevé (OSM, IGN), à bords nets.
# sols3 : + carte des matières (détails dessinés à l'écran) et nuances réelles tirées de la photo aérienne.
# La photo aérienne sert aussi à repérer la végétation. N'écrase jamais un fichier : supprimer ou renommer avant de refaire.
import json,sys,io,math,random,time,os,urllib.request,urllib.parse
from PIL import Image,ImageDraw,ImageFilter,ImageChops
HERE=os.path.dirname(os.path.abspath(__file__)); D=HERE+'/../../public/data/boulogne/'; CACHE=HERE+'/sols-cache/'
def get(url,name,data=None):
    p=CACHE+name
    if not os.path.exists(p):
        b=urllib.request.urlopen(urllib.request.Request(url,data=data,headers={'User-Agent':'vice-world-import'}),timeout=180).read()
        with open(p,'xb') as f: f.write(b)
        time.sleep(1)
    return open(p,'rb').read()
def lambert93(lat,lon):
    a,e=6378137,0.0818191910428158; r=math.radians
    iso=lambda p:math.atanh(math.sin(p))-e*math.atanh(e*math.sin(p))
    m=lambda p:math.cos(p)/math.sqrt(1-(e*math.sin(p))**2)
    p1,p2,p0=r(44),r(49),r(46.5)
    n=math.log(m(p1)/m(p2))/(iso(p2)-iso(p1)); c=a*m(p1)*math.exp(n*iso(p1))/n
    R=c*math.exp(-n*iso(r(lat))); g=n*r(lon-3)
    return 700000+R*math.sin(g), 6600000+c*math.exp(-n*iso(p0))-R*math.cos(g)
load=lambda n:json.load(open(D+n+'.json',encoding='utf-8'))
o=load('manifest')['origin']
local=lambda E,N:((E-o['e'])*10,(o['n']-N)*10)
B='(50.70,1.55,50.76,1.64)'
Q='[out:json][timeout:170];('+''.join(f'way{k}{B};' for k in ('["highway"]','["landuse"]','["leisure"]','["amenity"="parking"]','["man_made"="pier"]','["natural"~"^(beach|sand|wood|scrub|grassland)$"]','["place"="square"]','["area:highway"]'))+');out tags geom;'
osm=None
for attempt in range(9):
    server=('https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter')[attempt%3]
    try:
        p=CACHE+'osm-usage-valide.json'
        if not os.path.exists(p):
            raw=urllib.request.urlopen(urllib.request.Request(server,data=urllib.parse.urlencode({'data':Q}).encode(),headers={'User-Agent':'vice-world-import'}),timeout=190).read()
            assert json.loads(raw)['elements'] and 'remark' not in json.loads(raw),'réponse incomplète'
            with open(p,'xb') as f: f.write(raw)
        osm=json.load(open(p,encoding='utf-8'))['elements']; break
    except Exception as ex: print('OpenStreetMap',ex); time.sleep(20)
assert osm,'OpenStreetMap indisponible'
ways=[(w.get('tags',{}),[local(*lambert93(p['lat'],p['lon'])) for p in w.get('geometry',[])]) for w in osm]
def ign(layer):
    u=f'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:{layer}&OUTPUTFORMAT=application/json&SRSNAME=urn:ogc:def:crs:EPSG::2154&BBOX=598000,7068000,604000,7073000,urn:ogc:def:crs:EPSG::2154&COUNT=5000'
    out=[]
    for f in json.loads(get(u,f'ign-{layer}.json'))['features']:
        g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for p in polys: out.append((f['properties'].get('nature'),[local(q[0],q[1]) for q in p[0]]))
    return out
activities,pitches,cemeteries=ign('zone_d_activite_ou_d_interet'),ign('terrain_de_sport'),ign('cimetiere')
# matières : nom, couleur, grain, joint (pas en points de 12 cm, 0 = sans)
M=[('indéterminé minéral',(150,143,130),7,0),('chaussée',(82,80,77),9,0),('trottoir',(168,162,150),6,5),('pavés',(124,118,108),10,2),('dalles',(190,178,156),6,9),
   ('béton industriel',(158,156,150),5,40),('quai en pierre',(138,130,116),9,14),('parking',(100,98,96),8,0),('zone commerciale',(124,120,114),6,0),('terre',(134,110,82),14,0),
   ('sable',(214,196,146),9,0),('pelouse',(108,132,66),12,0),('espace paysager',(122,146,74),9,0),('boisé',(82,102,54),18,0),('gravier',(170,156,132),18,0),('terrain de sport',(98,140,76),5,0),('bordure',(204,200,190),4,6),('piste',(168,92,72),6,0),('ponton',(136,112,88),8,4)]
I={m[0]:k for k,m in enumerate(M)}
SURF={'asphalt':'chaussée','concrete':'béton industriel','concrete:plates':'béton industriel','paving_stones':'dalles','sett':'pavés','cobblestone':'pavés','unhewn_cobblestone':'pavés','gravel':'gravier','fine_gravel':'gravier','compacted':'gravier','pebblestone':'gravier','ground':'terre','dirt':'terre','earth':'terre','grass':'pelouse','sand':'sable','wood':'ponton','tartan':'piste'}
W=4096
def tile(k):
    name,col,grain,joint=M[k]; rnd=random.Random(k); t=Image.new('RGB',(256,256))
    px=[]
    for y in range(256):
        for x in range(256):
            v=rnd.randint(-grain,grain)
            # joints en points de la grande image (deux fois plus fine que le fichier)
            if joint:
                j=joint*2; shift=(y//j)%2*(j//2)
                if y%j<2 or (x+shift)%j<2: v-=22
            px.append((col[0]+v,col[1]+v,col[2]+v))
    t.putdata(px); big=Image.new('RGB',(W,W))
    for x in range(0,W,256):
        for y in range(0,W,256): big.paste(t,(x,y))
    return big
tiles={}
result={}
# --- relevés d'OpenStreetMap : marquages, accès, noms de rues ---
marks=json.load(open(CACHE+'osm-marquages.json',encoding='utf-8'))['elements']
point=lambda p:local(*lambert93(p['lat'],p['lon']))
mways=[(w.get('tags',{}),[point(p) for p in w['geometry']]) for w in marks if w['type']=='way' and w.get('geometry')]
mnodes=[(n['tags'],point(n)) for n in marks if n['type']=='node' and n.get('tags')]
# rues et places pavées vues sur les photos de Wikimedia Commons (docs/sols-v4/commons)
PHOTO=('Rue de Lille','Place Godefroy de Bouillon','Place de la Résistance','Rue de Bernet')
segments=[(t,a,b) for t,p in mways if t.get('highway') not in(None,'footway','steps','path','crossing') for a,b in zip(p,p[1:])]
def match(a,b):
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; best=None
    for t,c,d in segments:
        if abs(c[0]-mx)>900 or abs(c[1]-my)>900: continue
        vx,vy=d[0]-c[0],d[1]-c[1]; l=vx*vx+vy*vy or 1
        u=max(0,min(1,((mx-c[0])*vx+(my-c[1])*vy)/l)); e=math.hypot(mx-c[0]-vx*u,my-c[1]-vy*u)
        if e<60 and (best is None or e<best[0]): best=(e,t,1 if vx*(b[0]-a[0])+vy*(b[1]-a[1])>=0 else -1)
    return best
for sid in sys.argv[1:]:
    assert not os.path.exists(D+sid+'.sol4.jpg'),sid+' existe déjà'
    s=load(sid); i,j=map(int,sid.split('_'))
    P=lambda p:[((x-s['x'])/s['size']*W,(z-s['z'])/s['size']*W) for x,z in p]
    pairs=lambda a:list(zip(a[0::2],a[1::2]))
    px_m=W/500
    cls=Image.new('L',(W,W),I['indéterminé minéral']); sure=Image.new('L',(W,W),0); d,c=ImageDraw.Draw(cls),ImageDraw.Draw(sure)
    def area(p,name,level):
        if len(p)>=3: d.polygon(P(p),fill=I[name]); c.polygon(P(p),fill=level)
    def line(p,metres,name,level):
        if len(p)>=2:
            q=P(p); w=max(1,round(metres*px_m)); d.line(q,fill=I[name],width=w,joint='curve'); c.line(q,fill=level,width=w,joint='curve')
            for x,y in (q[0],q[-1]): d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2],fill=I[name])
    closed=[(t,p) for t,p in ways if len(p)>3 and p[0]==p[-1]]
    # 1. grandes zones d'usage
    for t,p in closed:
        if t.get('landuse') in('industrial','harbour','port'): area(p,'béton industriel',1)
        elif t.get('landuse') in('commercial','retail'): area(p,'zone commerciale',1)
    for n,p in activities:
        if n in('Zone industrielle','Divers industriel'): area(p,'béton industriel',1)
    # 2. végétation vue sur la photo aérienne, contours lissés
    photo=Image.open(io.BytesIO(get(f'https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:2154&BBOX={i*500},{j*500},{i*500+500},{j*500+500}&WIDTH=1000&HEIGHT=1000&FORMAT=image/jpeg',sid+'.jpg'))).convert('RGB').filter(ImageFilter.GaussianBlur(1))
    veg=Image.new('L',photo.size); veg.putdata([255 if (2*g-r-b>16 or (g>r and g>b+6)) and r+g+b>110 else 0 for r,g,b in photo.getdata()])
    veg=veg.filter(ImageFilter.ModeFilter(7)).resize((W,W),Image.BICUBIC).filter(ImageFilter.GaussianBlur(4)).point(lambda v:255 if v>127 else 0)
    cls.paste(I['pelouse'],mask=veg); sure.paste(1,mask=veg)
    # 3. usages précis
    for t,p in closed:
        if t.get('leisure') in('park','garden'):
            m=Image.new('L',(W,W)); ImageDraw.Draw(m).polygon(P(p),fill=255)
            both=Image.new('L',(W,W)); both.paste(veg,mask=m); cls.paste(I['espace paysager'],mask=both); sure.paste(1,mask=both)
        if t.get('natural') in('wood','scrub') or t.get('landuse')=='forest': area(p,'boisé',2)
        if t.get('natural') in('beach','sand'): area(p,'sable',2)
        if t.get('landuse')=='cemetery': area(p,'gravier',1)
    for _,p in cemeteries: area(p,'gravier',1)
    for n,p in pitches: area(p,'piste' if n=='Piste de sport' else 'terrain de sport',1)
    for t,p in closed:
        if t.get('amenity')=='parking' and not t.get('parking') in('underground','multi-storey'): area(p,SURF.get(t.get('surface'),'parking'),2 if t.get('surface') in SURF else 1)
    for z in load(sid+'.decor')['parkings']: area(pairs(z['ring']),'parking',1)
    for t,p in closed:
        if t.get('place')=='square' or (t.get('highway')=='pedestrian') or t.get('area:highway') in('pedestrian','footway'): area(p,SURF.get(t.get('surface'),'dalles'),2 if t.get('surface') in SURF else 1)
        elif t.get('surface') in SURF and not t.get('highway'): area(p,SURF[t['surface']],2)
    # 4. pieds de façades, trottoirs, bordures, chaussées (ce secteur et ses voisins, pour les raccords)
    near=[]
    for di in(-1,0,1):
        for dj in(-1,0,1):
            try: near.append(load(f'{i+di}_{j+dj}'))
            except FileNotFoundError: pass
    built=set()
    for n in near:
        for b in n['buildings']:
            ring=pairs(b['ring']); line(ring+ring[:1],2.0,'trottoir',0); built.update((int(x//150),int(z//150)) for x,z in ring)
    urban=lambda x,z:any((int(x//150)+a,int(z//150)+b) in built for a in(-1,0,1) for b in(-1,0,1))
    roads=[(n['id'],k,r,[(r['pts'][a],r['pts'][a+2]) for a in range(0,len(r['pts']),3)]) for n in near for k,r in enumerate(n['roads']) if r['level']==0 and r['kind'] not in('Escalier',)]
    street=[x for x in roads if x[2]['kind'].startswith('Route à')]
    stones=[(a[0]+(b[0]-a[0])*f/10,a[1]+(b[1]-a[1])*f/10) for t,p in ways if t.get('highway') and SURF.get(t.get('surface'))=='pavés' for a,b in zip(p,p[1:]) for f in range(11)]
    paved=set(); photo=set(); axes=[]; velo=[]
    for n,k,r,p in roads:
        mids=[((a[0]+b[0])/2,(a[1]+b[1])/2) for a,b in zip(p,p[1:])]
        if n==sid:
            found=[m for m in (match(a,b) for a,b in zip(p,p[1:])) if m]
            if found:
                _,t,way=found[len(found)//2]
                if t.get('name') in PHOTO: paved.add((n,k)); photo.add(k)
                if int(t.get('lanes','1').split(';')[0] or 1)>=2: axes.append(k)
                for tag,side in (('right',1),('left',-1),('both',1),('both',-1)):
                    if t.get('cycleway:'+tag)=='lane' or (tag!='both' and t.get('cycleway')=='lane'): velo.append([k,side*way,int(t.get('cycleway:surface:colour')=='red')])
        if mids and stones and sum(any(abs(m[0]-q[0])<50 and abs(m[1]-q[1])<50 for q in stones) for m in mids)>len(mids)/2: paved.add((n,k))
    for extra,name in ((3.6,'trottoir'),(0.5,'bordure')):
        for n,k,r,p in street:
            for a,b in zip(p,p[1:]):
                if urban((a[0]+b[0])/2,(a[1]+b[1])/2): line([a,b],max(3,r['w'])+extra,name,0)
    for t,p in ways:
        h=t.get('highway')
        if h in('footway','path','pedestrian','cycleway') and p and not(p[0]==p[-1] and t.get('area')=='yes'):
            line(p,4 if h=='pedestrian' else 1.8,SURF.get(t.get('surface'),'dalles' if h=='pedestrian' else 'trottoir' if h!='path' else 'terre'),2 if t.get('surface') in SURF else 1)
    # accès et allées de desserte relevés, pour qu'ils se distinguent des cours et des zones industrielles
    for t,p in mways:
        if t.get('highway')=='service': line(p,3.5 if t.get('service')=='parking_aisle' else 4,SURF.get(t.get('surface'),'chaussée'),1)
    for n,k,r,p in roads:
        if r['kind']=='Sentier': continue
        line(p,max(3,r['w']),'pavés' if (n,k) in paved else 'gravier' if r['kind']=='Route empierrée' else 'chaussée',2 if (n,k) in paved else 1)
    # 5. quais et pontons
    for q in load(sid+'.eau')['quays']:
        line(pairs(q),12,'quai en pierre',1); line(pairs(q),1.2,'bordure',1)
    for t,p in ways:
        if t.get('man_made')=='pier':
            name=SURF.get(t.get('surface'),'quai en pierre')
            if p and p[0]==p[-1]: area(p,name,1)
            else: line(p,3,name,1)
    inside=lambda q:s['x']<=q[0]<s['x']+s['size'] and s['z']<=q[1]<s['z']+s['size']
    spaces=[p for t,p in mways if t.get('amenity')=='parking_space' and len(p)>3]
    passages=[[round(x/10,2),round(y/10,2)] for t,(x,y) in mnodes if t.get('highway')=='crossing' and inside((x,y)) and t.get('crossing:markings')!='no' and t.get('crossing')!='unmarked' and (t.get('crossing:markings') or t.get('crossing') in('marked','zebra','uncontrolled','traffic_signals'))]
    arrets=[[round(x/10,2),round(y/10,2),int(t['highway']=='give_way')] for t,(x,y) in mnodes if t.get('highway') in('stop','give_way') and inside((x,y))]
    places=[[round(v/10,2) for q in p for v in q] for p in spaces if inside(p[0])]
    out=Image.new('RGB',(W,W))
    for k in sorted({v for _,v in cls.getcolors(64)}):
        if k not in tiles: tiles[k]=tile(k)
        out.paste(tiles[k],mask=cls.point([255 if v==k else 0 for v in range(256)]))
    out=out.resize((2048,2048),Image.LANCZOS)
    # nuances réelles : la photo, débarrassée des voitures par un filtre médian, éclaircit ou fonce le sol
    smooth=Image.open(CACHE+sid+'.jpg').convert('RGB').filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(2))
    grey=smooth.convert('L'); mean=sorted(grey.getdata())[len(grey.getdata())//2]
    shade=grey.point(lambda v:max(108,min(148,round(128+(v-mean)*0.22)))).resize((2048,2048),Image.BICUBIC)
    out=ImageChops.multiply(out,Image.merge('RGB',[shade]*3)).point(lambda v:min(255,round(v*255/128)))
    # surfaces de matière inconnue : à moitié la couleur réellement vue du ciel, rien d'inventé
    unknown=cls.point([128 if v==0 else 0 for v in range(256)]).resize((2048,2048),Image.NEAREST)
    out.paste(smooth.resize((2048,2048),Image.BICUBIC),mask=unknown)
    draw=ImageDraw.Draw(out)
    for q in spaces:
        draw.line([(x/2,y/2) for x,y in P(q+q[:1])],fill=(214,212,204),width=1)
    out.save(D+sid+'.sol4.jpg',quality=88)
    cls.point([min(255,v*10) for v in range(256)]).resize((2048,2048),Image.NEAREST).save(D+sid+'.mat4.png',optimize=True)
    share={M[v][0]:round(n*100/W/W,1) for n,v in cls.getcolors(64)}
    conf={['estimé','usage relevé','matière relevée'][v]:round(n*100/W/W,1) for n,v in sure.getcolors(8)}
    result[sid]={'paves':sorted(k for n,k in paved if n==sid),'parts':share,'confiance':conf,'photo':sorted(photo),'passages':passages,'arrets':arrets,'places':places,'axes':sorted(set(axes)),'velo':velo}
    print(sid,conf,share,'passages',len(passages),'arrets',len(arrets),'places',len(places),'axes',len(axes),'velo',len(velo),'photo',len(photo),flush=True)
with open(D+'sols4.json','x',encoding='utf-8') as f: json.dump(result,f,ensure_ascii=False)
