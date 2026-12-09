# à quelle face d'empreinte tombe chaque détail de la photo 22 (u = distance le long de la face, h = hauteur sur sol)
exec(open('geo.py',encoding='utf8').read())
p=json.load(open('poses.json'))['22']
FACES={'521 A':((769.7,13.1),(769.9,11.0)),'521 B':((769.9,11.0),(773.4,6.3)),'518 retour':((773.4,6.3),(772.4,5.5)),'518 rue':((772.4,5.5),(775.4,2.0)),'161':((760.6,22.9),(766.1,15.4))}
PTS={'pignon pointe':(700,538),'pignon coin gauche haut':(648,632),'pignon bord droit':(722,700),'horloge':(691,840),'plaque':(696,900),
 'jaune corniche gauche':(722,632),'jaune corniche droite':(835,528),'vitres haut gauche':(727,690),'vitres bas gauche':(727,765),'vitres haut droite':(795,600),'vitres bas droite':(797,690),'boutique baie bas':(850,962),'boutique baie haut':(850,825),'pierre coin loin':(838,300)}
for n,(u,v) in PTS.items():
    C,d=ray(p,u,v);out=[]
    for f,(a,b) in FACES.items():
        L=math.dist(a,b);t=((b[0]-a[0])/L,(b[1]-a[1])/L);nx,nz=-t[1],t[0]
        den=d[0]*nx+d[2]*nz
        if abs(den)<1e-6: continue
        k=((a[0]-C[0])*nx+(a[1]-C[2])*nz)/den;P=add(C,d,k);s=(P[0]-a[0])*t[0]+(P[2]-a[1])*t[1]
        if k>0 and -0.4<s<L+0.4: out.append('%s u=%.1f/%.1f h=%.1f dist=%.0f'%(f,s,L,P[1]-hat(P[0],P[2]),k))
    print(n,':',' | '.join(out))
