import array
exec(open('../geometrie/geo.py',encoding='utf8').read())
P=json.load(open('../geometrie/poses.json'))
a,b=array.array('f'),array.array('f');a.frombytes(open('lidar/fond-MNS.bil','rb').read());b.frombytes(open('lidar/fond-MNT.bil','rb').read())
def haut(x,z):  # fenetre x 775..825, z -50..0
    r,c=int((z+50)*2),int((x-775)*2)
    return a[r*100+c]-b[r*100+c] if 0<=r<100 and 0<=c<100 else None
def edges(i):
    q=S['buildings'][i]['ring'];q=[(q[k]/10,q[k+1]/10) for k in range(0,len(q),2)];return list(zip(q,q[1:]+q[:1]))
def premier(C,d):
    best=None
    for i,bd in enumerate(S['buildings']):
        for p1,p2 in edges(i):
            ex,ez=p2[0]-p1[0],p2[1]-p1[1];den=d[0]*ez-d[2]*ex
            if abs(den)<1e-9: continue
            k=((p1[0]-C[0])*ez-(p1[1]-C[2])*ex)/den;s=((p1[0]-C[0])*d[2]-(p1[1]-C[2])*d[0])/den
            if k>1 and 0<=s<=1:
                Q=add(C,d,k)
                if Q[1]-hat(Q[0],Q[2])<=bd['h']+3 and (best is None or k<best[0]): best=(k,i,Q)
    return best
for nom,k,u,v in (('maison lucarne','22',600,830),('maison lucarne haut','22',615,800),('maison droite','22',650,880)):
    h=premier(*ray(P[k],u,v))
    print(nom,h and ('batiment %d a %.0f m, haut visee %.1f, h IGN %s'%(h[1],h[0],h[2][1]-hat(h[2][0],h[2][2]),S['buildings'][h[1]]['h'])))
def sol(k,u,v):
    C,d=ray(P[k],u,v)
    for i in range(20,1200):
        Q=add(C,d,i*0.1)
        if Q[1]<=hat(Q[0],Q[2]): return (round(Q[0],1),round(Q[2],1))
for nom,k,u,v in (('potelet photo4 a','04',478,1148),('potelet photo4 b','04',522,1143),('pied mur 22 a','22',535,948),('pied mur 22 b','22',580,950),('pied mur 4 a','04',665,1120),('pied mur 4 b','04',740,1100),('pied arbre 22','22',548,945)):
    q=sol(k,u,v);print(nom,q,'laser',q and haut(*q) and round(haut(*q),1))
print('--- potelets (photo 4)',[sol('04',u,v) for u,v in ((435,1150),(465,1147),(495,1150),(532,1142),(560,1137))])
pts=[(haut(x/2,z/2),x/2,z/2) for x in range(1568,1592) for z in range(-62,-40) if haut(x/2,z/2)]
top=max(pts);crown=[(x,z) for h,x,z in pts if h>5]
print('arbre sommet %.1f, centre'%top[0],[round(sum(c)/len(crown),1) for c in zip(*crown)],'rayon %.1f'%math.sqrt(len(crown)*0.25/math.pi))
for k in range(0,9):
    x,z=783.6+(797.4-783.6)*k/8,-15.4+(-27.4+15.4)*k/8
    print('mur',round(x,1),round(z,1),round(max(haut(x+i*0.5,z+i*0.55) or 0 for i in (-2,-1,0,1,2)),1))
C,d=ray(P['22'],612,815);h=premier(C,d)
for p1,p2 in edges(697):
    L=math.dist(p1,p2);t=((p2[0]-p1[0])/L,(p2[1]-p1[1])/L);s=(h[2][0]-p1[0])*t[0]+(h[2][2]-p1[1])*t[1]
    if -0.2<=s<=L+0.2 and abs((h[2][0]-p1[0])*-t[1]+(h[2][2]-p1[1])*t[0])<0.3: print('lucarne face',p1,p2,'u=%.1f'%s,'hauteur %.1f'%(h[2][1]-hat(h[2][0],h[2][2])))
