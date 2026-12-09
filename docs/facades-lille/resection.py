# calage de la photo 22 : position, cap, focale, d'après le dôme et deux angles de l'immeuble 184
import json,math,random
D='F:/VICE-WORLD/public/data/boulogne/1204_14141'
S=json.load(open(D+'.json',encoding='utf8'))
def hat(x,z):
    n=int(S['size']/S['step'])+1;fx=(x*10-S['x'])/S['step'];fz=(z*10-S['z'])/S['step'];i,j=int(fx),int(fz);u,v=fx-i,fz-j
    g=lambda a,b:S['heights'][min(n-1,b)*n+min(n-1,a)]/10
    return g(i,j)*(1-u)*(1-v)+g(i+1,j)*u*(1-v)+g(i,j+1)*(1-u)*v+g(i+1,j+1)*u*v
def project(p,pt):
    x,z,yaw,pitch,f=p;F=(-math.sin(yaw)*math.cos(pitch),math.sin(pitch),-math.cos(yaw)*math.cos(pitch));R=(math.cos(yaw),0,-math.sin(yaw))
    U=(R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0])
    v=(pt[0]-x,pt[1]-(hat(x,z)+1.65),pt[2]-z);k=sum(a*b for a,b in zip(v,F))
    if k<1: return None
    return 480+f*sum(a*b for a,b in zip(v,R))/k, 640-f*sum(a*b for a,b in zip(v,U))/k
V3,V2=(776.6,-9.4),(783.6,-15.4)
def cost(p,H):
    c=0
    q=project(p,(807.3,140,-72.1));c+=((q[0]-425)/8)**2
    for (x,z),px,gy,cy in ((V3,447,942,565),(V2,522,940,620)):
        a=project(p,(x,hat(x,z),z));b=project(p,(x,hat(x,z)+H,z))
        if not a or not b: return 1e9
        c+=((a[0]-px)/6)**2+((a[1]-gy)/12)**2+((b[1]-cy)/12)**2
    return c+((p[4]-1000)/150)**2+((H-13.5)/2)**2
random.seed(1);best=(1e18,None)
for t in range(8):
    p=[756+random.uniform(-8,8),22+random.uniform(-8,8),-0.55,0.25,1000];H=13.5;c=cost(p,H);step=[3,3,.1,.08,80,1]
    for it in range(6000):
        q=p[:];h=H;k=random.randrange(6)
        d=random.gauss(0,step[k]*(0.998**(it/3)+.02))
        if k<5: q[k]+=d
        else: h+=d
        n=cost(q,h)
        if n<c:p,H,c=q,h,n
    if c<best[0]: best=(c,p,H)
c,p,H=best;print('ecart',round(c,1),'x %.1f z %.1f cap %.3f pente %.3f focale %.0f corniche %.1f'%(*p,H))
for i in (906,880,194,196,184,193,29):
    b=S['buildings'][i];r=[(b['ring'][k]/10,b['ring'][k+1]/10) for k in range(0,len(b['ring']),2)]
    out=[]
    for x,z in r:
        a=project(p,(x,hat(x,z)+b['h'],z))
        if a and -300<a[0]<900: out.append(f"({x},{z})->x{a[0]:.0f},y{a[1]:.0f}")
    print(i,'h',b['h'],out)
json.dump({'x':p[0],'z':p[1],'cap':p[2],'pente':p[3],'f':p[4],'corniche184':H},open('pose22.json','w'))
