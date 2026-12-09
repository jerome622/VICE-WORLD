# hauteurs au-dessus du sol (IGN LiDAR HD, MNS - MNT, pas de 0,5 m) avec les empreintes et les visées vers la ruine
import json,math,array
from PIL import Image,ImageDraw
a,b=array.array('f'),array.array('f')
a.frombytes(open('lidar/MNS.bil','rb').read());b.frombytes(open('lidar/MNT.bil','rb').read())
H=[a[i]-b[i] for i in range(10000)]
K=18;im=Image.new('RGB',(50*K,50*K));d=ImageDraw.Draw(im)
P=lambda x,z:((x-750)*K,(z+20)*K)
for r in range(100):
    for c in range(100):
        h=H[r*100+c];g=max(0,min(255,int(h*14)))
        d.rectangle((c*K/2,r*K/2,(c+1)*K/2,(r+1)*K/2),fill=(g,g,g))
S=json.load(open('F:/VICE-WORLD/public/data/boulogne/1204_14141.json'))
for i,bd in enumerate(S['buildings']):
    q=[(bd['ring'][k]/10,bd['ring'][k+1]/10) for k in range(0,len(bd['ring']),2)]
    if any(750<x<800 and -20<z<30 for x,z in q):
        d.line([P(*v) for v in q+q[:1]],fill='cyan',width=2);m=(sum(v[0] for v in q)/len(q),sum(v[1] for v in q)/len(q));d.text(P(*m),str(i),fill='yellow')
cam=json.load(open('../geometrie/poses.json'))['22'];x0,z0,yaw,pitch,f=cam
for u in (724,776,828):
    ang=yaw-math.atan((u-480)/(f*math.cos(pitch)))
    d.line([P(x0,z0),P(x0-math.sin(ang)*45,z0-math.cos(ang)*45)],fill='red')
im.save('lidar.png')
def hat(x,z): return H[int((z+20)*2)*100+int((x-750)*2)]
for name,(p,q) in {'521/518':((773.5,6),(777.2,10.4)),'521 fond':((777.2,10.4),(781.6,15.5)),'521 sud':((769.7,13.1),(775.7,21))}.items():
    L=math.dist(p,q);n=int(L/0.5)+1
    for off in (-0.6,0,0.6):
        t=((q[0]-p[0])/L,(q[1]-p[1])/L)
        print(name,'decalage %+.1f'%off,[round(hat(p[0]+t[0]*k*0.5-t[1]*off,p[1]+t[1]*k*0.5+t[0]*off),1) for k in range(n)])
