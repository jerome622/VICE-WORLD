# photos Panoramax proches d'un point du jeu, tournées vers lui. Seules des coordonnées sont envoyées.
import json,sys,math,urllib.request,time
sys.stdout.reconfigure(encoding='utf-8')
def l93(lon,lat):
    e=0.0818191910428158;n=0.7256077650532670;C=11754255.426096
    p=math.radians(lat);L=math.log(math.tan(math.pi/4+p/2)*((1-e*math.sin(p))/(1+e*math.sin(p)))**(e/2))
    R=C*math.exp(-n*L);g=n*math.radians(lon-3)
    return 700000+R*math.sin(g)-601250, 7070750-(12655612.049876-R*math.cos(g))
def inv(x,z):
    lon,lat=1.613,50.725
    for _ in range(6):
        a=l93(lon,lat);b=l93(lon+1e-4,lat);c=l93(lon,lat+1e-4)
        J=((b[0]-a[0],c[0]-a[0]),(b[1]-a[1],c[1]-a[1]));d=J[0][0]*J[1][1]-J[0][1]*J[1][0];ex,ez=x-a[0],z-a[1]
        lon+=1e-4*(ex*J[1][1]-J[0][1]*ez)/d;lat+=1e-4*(J[0][0]*ez-ex*J[1][0])/d
    return lon,lat
for arg in sys.argv[1:]:
    name,x,z=arg.split(':');x,z=float(x),float(z)
    lon,lat=inv(x,z);dl=0.00035
    url=f'https://api.panoramax.xyz/api/search?bbox={lon-dl},{lat-dl},{lon+dl},{lat+dl}&limit=300'
    F=json.load(urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'vice-world-references/1.0'}),timeout=60))['features']
    best=[]
    for f in F:
        px,pz=l93(*f['geometry']['coordinates'][:2]);d=math.hypot(px-x,pz-z);p=f['properties']
        az=p.get('view:azimuth');fov=(p.get('pers:interior_orientation') or {}).get('field_of_view') or 70
        want=math.degrees(math.atan2(x-px,pz-z))%360
        diff=0 if az is None else abs((want-az+180)%360-180)
        if 3<d<25 and (fov>300 or diff<25): best.append((d,f,fov,az,want))
    best.sort(key=lambda b:b[0])
    print(name,len(F),len(best))
    for k,(d,f,fov,az,want) in enumerate(best[:2]):
        a=f['assets'].get('sd') or f['assets']['hd']
        raw=urllib.request.urlopen(urllib.request.Request(a['href'],headers={'User-Agent':'vice-world-references/1.0'}),timeout=60).read()
        if fov>300:
            from PIL import Image;import io
            im=Image.open(io.BytesIO(raw)).convert('RGB');W,H=im.size
            u=(((want-(az or 0)+180)%360)/360)*W; wide=Image.new('RGB',(W*2,H));wide.paste(im,(0,0));wide.paste(im,(W,0))
            if u<W*0.15:u+=W
            wide.crop((int(u-W*0.12),int(H*0.25),int(u+W*0.12),int(H*0.72))).resize((700,687)).save(f'photos/pano-{name}-{k}.jpg')
        else: open(f'photos/pano-{name}-{k}.jpg','wb').write(raw)
        p=f['properties']
        line=f"pano-{name}-{k}.jpg | Panoramax {f['id']} | {', '.join(x.get('name','?') for x in f.get('providers',[]))} | {p.get('license')} | {url.split('/search')[0]}/collections/{f.get('collection')}/items/{f['id']} | {p.get('datetime','')[:10]} à {d:.0f} m"
        open('photos/SOURCES.txt','a',encoding='utf-8').write(line+'\n');print(line)
