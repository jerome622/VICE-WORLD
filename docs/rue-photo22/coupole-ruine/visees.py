exec(open('lidar.py',encoding='utf8').read().split('K=18')[0])
exec(open('../geometrie/geo.py',encoding='utf8').read())
p=json.load(open('../geometrie/poses.json'))['22']
def haut(x,z):
    r,c=int((z+20)*2),int((x-750)*2)
    return H[r*100+c] if 0<=r<100 and 0<=c<100 else None
# crête sur la photo, puis ciel juste au-dessus : le laser doit couper les premières et pas les secondes
for nom,pts in (('crete',((724,545),(750,505),(776,478),(800,440),(828,415))),('ciel au-dessus',((724,505),(750,465),(776,430),(800,395),(828,370)))):
    for u,v in pts:
        C,d=ray(p,u,v);hit='rien jusqu au bord'
        for k in [i*0.25 for i in range(40,240)]:
            P=add(C,d,k);m=haut(P[0],P[2])
            if m is None: break
            hv=P[1]-hat(P[0],P[2])
            if m>=hv and m>3: hit='coupe a %.0f m (%.1f, %.1f), hauteur %.1f'%(k,P[0],P[2],hv);break
        print(nom,(u,v),hit)
