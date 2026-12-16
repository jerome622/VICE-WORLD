import json,math,numpy as np
d=json.load(open('../boulogne-quais/src/toits-nausicaa-lidar.json')); P=np.array(d['pos']).reshape(-1,3); L=d['edges'][0]
pts=[(P[i][0],P[i][2],P[i][1]) for i in L]
def rdp(p,e):
    if len(p)<3: return p
    a,b=np.array(p[0][:2]),np.array(p[-1][:2]); ab=b-a; n=np.hypot(*ab)+1e-9
    dm,im=0,0
    for i in range(1,len(p)-1):
        v=np.array(p[i][:2])-a; dd=abs(ab[0]*v[1]-ab[1]*v[0])/n
        if dd>dm: dm,im=dd,i
    if dm>e: return rdp(p[:im+1],e)[:-1]+rdp(p[im:],e)
    return [p[0],p[-1]]
def rdpc(p,e):
    k=max(range(len(p)),key=lambda i:math.hypot(p[i][0]-p[0][0],p[i][1]-p[0][1]))
    a=rdp(p[:k+1],e); b=rdp(p[k:]+[p[0]],e); return a[:-1]+b
for e in (0.5,1.0,1.5):
    s=rdpc(pts,e); print('eps',e,'sommets',len(s))
s=rdpc(pts,1.0)+[pts[0]]
D0=(95.7,-133.15); Yw=1.195; Out=(math.sin(Yw),math.cos(Yw))
for i in range(len(s)-1):
    a,b=s[i],s[i+1]; L_=math.hypot(b[0]-a[0],b[1]-a[1]); 
    print(i,[round(v,1) for v in a[:2]],'h=%.1f'%a[2],'L=%.1f'%L_)
dm=min(math.hypot(((a[0]+b[0])/2-D0[0]),((a[1]+b[1])/2-D0[1])) for a,b in zip(s,s[1:]))
print('dist D0 -> segment le plus proche',round(dm,1))
