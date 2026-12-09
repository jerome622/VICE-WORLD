# pentes le long de l'axe de la rue : terrain du jeu (5 m) comparé au laser IGN ; calcul pour 2,5 m et 1 m
import json,math,array
from PIL import Image,ImageDraw,ImageFont
AXE=[(691.4,99.6),(701.8,92.3),(709.5,84.5),(730.9,56.7),(752.6,28),(765.2,11.2),(771.5,3),(776,-2.2),(785.9,-12.2),(801.6,-26.6),(807.9,-31.5),(822.4,-42.4),(831.1,-50.1),(857.3,-75.1)]
S={t:json.load(open(f'F:/VICE-WORLD/public/data/boulogne/{t}.json',encoding='utf8')) for t in ('1203_14141','1204_14141')}
def tri(h,u,v):
    i,j=int(math.floor(u)),int(math.floor(v));a,b=u-i,v-j
    if a+b<=1: return h(i,j)+(h(i+1,j)-h(i,j))*a+(h(i,j+1)-h(i,j))*b
    return h(i+1,j+1)+(h(i,j+1)-h(i+1,j+1))*(1-a)+(h(i+1,j)-h(i+1,j+1))*(1-b)
def jeu(x,z):
    s=S['1203_14141' if x<750 else '1204_14141'];n=s['size']//s['step']+1
    return tri(lambda c,r:s['heights'][r*n+c]/10,(x*10-s['x'])/s['step'],(z*10-s['z'])/s['step'])
d=array.array('f',open('../audit-sols-remparts/lidar-mnt.bil','rb').read())
def lid(x,z):
    u=max(0,min(922.99,(x-480)*2-.5));v=max(0,min(1054.99,(z+200)*2-.5));i,j=int(u),int(v);a,b=u-i,v-j;h=lambda c,r:d[r*924+c]
    return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
pts=[]
for (ax,az),(bx,bz) in zip(AXE,AXE[1:]):
    L=math.hypot(bx-ax,bz-az)
    for k in range(int(L*2)): pts.append((ax+(bx-ax)*k/(L*2),az+(bz-az)*k/(L*2)))
off=sorted(jeu(*p)-lid(*p) for p in pts)[len(pts)//2]
P={'laser':[lid(*p) for p in pts],'jeu (5 m)':[jeu(*p)-off for p in pts]}
for s in (2.5,1): P[f'{s} m']=[tri(lambda i,j:lid(i*s,j*s),p[0]/s,p[1]/s) for p in pts]
print('longueur',len(pts)/2,'m ; décalage',round(off,3))
for n,h in P.items():
    pente=[(h[i+2]-h[i])*100 for i in range(len(h)-2)]  # pente en % sur 1 m
    cass=[abs(pente[i+2]-pente[i]) for i in range(len(pente)-2)]
    e=sorted(abs(a-b) for a,b in zip(h,P['laser']))
    print(f"{n:10s} écart au laser : 95 % sous {e[int(len(e)*.95)]*100:.1f} cm, max {e[-1]*100:.1f} cm ; cassures de pente de plus de 3 points : {sum(c>3 for c in cass)} relevés, pire {max(cass):.1f} points")
W,H=1500,420;img=Image.new('RGB',(W,H),'white');g=ImageDraw.Draw(img);f=ImageFont.truetype('arial.ttf',16)
E_=[(j-l)*100 for j,l in zip(P['jeu (5 m)'],P['laser'])]
g.line([(0,H//2),(W,H//2)],fill=(0,0,0))
for v in (-20,-10,10,20): y=H//2-v*7;g.line([(0,y),(W,y)],fill=(220,220,220));g.text((4,y-18),f'{v} cm',font=f,fill=(100,100,100))
g.line([(i*W/len(E_),H//2-v*7) for i,v in enumerate(E_)],fill=(200,0,0),width=2)
g.text((70,8),'Terrain du jeu moins terrain laser, le long de la rue de Lille (à gauche le bas, à droite la Porte Neuve)',font=f,fill='black')
img.save('pentes.png')
