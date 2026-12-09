import json,math
f=json.load(open('pano-large.json',encoding='utf8'))['features']
O=(601250,7070750)
def l93(lat,lon):
    e=0.0818191910428158;r=math.pi/180
    iso=lambda p:math.log(math.tan(math.pi/4+p/2))-e/2*math.log((1+e*math.sin(p))/(1-e*math.sin(p)))
    n=0.725607765053267;R=11754255.426096*math.exp(-n*iso(lat*r));g=n*(lon-3)*r
    return 700000+R*math.sin(g),12655612.049876-R*math.cos(g)
import glob
segs=[]
for s in ['1203_14141','1204_14141']:
    for l in json.load(open(f'F:/VICE-WORLD/public/data/boulogne/{s}.osm.json',encoding='utf8'))['lines']:
        if l.get('name')=='Rue de Lille': segs+=l['segments']
def dist(x,z):
    best=1e9
    for ax,az,bx,bz in segs:
        dx,dz=bx-ax,bz-az;t=max(0,min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)))
        best=min(best,math.hypot(x-ax-dx*t,z-az-dz*t))
    return best
near=[]
for p in f:
    lon,lat=p['geometry']['coordinates'];E,N=l93(lat,lon);d=dist(E-O[0],O[1]-N)
    if d<20: near.append((d,p))
print(len(f),'photos dans la zone large,',len(near),'a moins de 20 m de la rue')
for d,p in sorted(near,key=lambda a:a[0])[:15]:
    pr=p['properties'];print(round(d,1),p['id'],p['geometry']['coordinates'],pr.get('datetime','')[:10],pr.get('view:azimuth'),pr.get('license'),pr.get('geovisio:producer'),pr.get('pers:interior_orientation',{}).get('field_of_view'))

print('--- ADRESSES')
ban=json.load(open('ban.json',encoding='utf8'))['numeros']
B=[];P=[]
for s in ['1203_14141','1204_14141']:
    j=json.load(open(f'F:/VICE-WORLD/public/data/boulogne/{s}.json',encoding='utf8'))
    a=json.load(open(f'F:/VICE-WORLD/public/data/boulogne/{s}.bati.json',encoding='utf8'))
    for i,b in enumerate(j['buildings']):
        B.append((s,i,b,a[i],[(b['ring'][k]/10,b['ring'][k+1]/10) for k in range(0,len(b['ring']),2)]))
    P+=json.load(open(f'F:/VICE-WORLD/public/data/boulogne/{s}.osm.json',encoding='utf8'))['points']
def ringd(x,z,r):
    best=1e9;inside=False
    for (ax,az),(bx,bz) in zip(r,r[1:]+r[:1]):
        dx,dz=bx-ax,bz-az;t=max(0,min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz or 1)))
        best=min(best,math.hypot(x-ax-dx*t,z-az-dz*t))
        if (az>z)!=(bz>z) and x<dx*(z-az)/dz+ax: inside=not inside
    return 0 if inside else best
def side(x,z):
    s=min(segs,key=lambda g:math.hypot((g[0]+g[2])/2-x,(g[1]+g[3])/2-z))
    ax,az,bx,bz=s
    if bx>ax: pass
    else: ax,az,bx,bz=bx,bz,ax,az   # sens ouest -> est (vers le nord-est)
    return 'nord-ouest' if (bx-ax)*(z-az)-(bz-az)*(x-ax)<0 else 'sud-est'
rows=[]
for n in sorted(ban,key=lambda n:(n['numero'],n.get('suffixe') or '')):
    lon,lat=n['position']['coordinates'];E,N=l93(lat,lon);x,z=E-O[0],O[1]-N
    d,s,i,b,a,r=min((ringd(x,z,r),s,i,b,a,r) for s,i,b,a,r in B) 
    shops=[p.get('name') for p in P if (p.get('shop') or p.get('amenity') in('restaurant','cafe','bar','pub','pharmacy','bank')) and ringd(p['x'],p['z'],r)<1.5 and p.get('name')]
    rows.append(dict(numero=f"{n['numero']}{n.get('suffixe') or ''}",cote=side(x,z),x=round(x,1),z=round(z,1),secteur=s,batiment=i,distance_m=round(d,1),hauteur_m=b['h'],etages=a['etages'],murs=a['murs'],toit=a['toit'],commerces_osm=shops))
json.dump(rows,open('facades.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
for r in rows: print(r['numero'],r['cote'][:1],r['x'],r['z'],r['secteur'][:4],r['batiment'],r['distance_m'],r['hauteur_m'],r['etages'],r['commerces_osm'])

from PIL import Image,ImageDraw
S=9;X0,X1,Z0,Z1=630,880,-95,135
im=Image.new('RGB',((X1-X0)*S,(Z1-Z0)*S),'white');d=ImageDraw.Draw(im);T=lambda x,z:((x-X0)*S,(z-Z0)*S)
for s,i,b,a,r in B:
    cx=sum(p[0] for p in r)/len(r);cz=sum(p[1] for p in r)/len(r)
    if X0<cx<X1 and Z0<cz<Z1 and dist(cx,cz)<30:
        d.polygon([T(*p) for p in r],outline='black');d.text(T(cx,cz),str(i),fill='blue')
for g in segs: d.line([T(g[0],g[1]),T(g[2],g[3])],fill='red',width=3)
for p in P:
    if (p.get('shop') or p.get('amenity')) and p.get('name') and dist(p['x'],p['z'])<14:
        d.ellipse([T(p['x']-.5,p['z']-.5),T(p['x']+.5,p['z']+.5)],fill='green');d.text(T(p['x'],p['z']),p['name'][:14],fill='green')
        if p.get('amenity') in('pharmacy',) or 'Auberge' in p['name'] or 'Notre' in p['name']: print('REPERE',p['name'],p['x'],p['z'])
for r in rows: d.text(T(r['x'],r['z']),r['numero'],fill='red')
im.save('plan.png')
