exec(open('visees.py',encoding='utf8').read().split('# crête sur')[0])
ax=(0.62,0.785);tr=(0.785,-0.62)     # axe du 521 et travers
O=(769.7,13.1)                       # angle ouest de l'empreinte
for s in (-1,0,0.5,1,2,3,5):
    row=[]
    for t in [i*0.5 for i in range(-2,15)]:
        x,z=O[0]+ax[0]*s+tr[0]*t,O[1]+ax[1]*s+tr[1]*t
        row.append('%.0f'%haut(x,z) if t%1 else '%.1f'%haut(x,z))
    print('s=%-4s'%s,' '.join(row))
for s in (0,1,2,3,5):
    out=[]
    for u,v in ((724,545),(750,505),(776,478),(800,440),(828,415),(840,400)):
        C,d=ray(p,u,v);o=(O[0]+ax[0]*s,O[1]+ax[1]*s)
        k=((o[0]-C[0])*ax[0]+(o[1]-C[2])*ax[1])/(d[0]*ax[0]+d[2]*ax[1]);P=add(C,d,k)
        out.append('t=%.1f h=%.1f'%((P[0]-o[0])*tr[0]+(P[2]-o[1])*tr[1],P[1]-hat(P[0],P[2])))
    print('crete dans le plan s=%s :'%s,' | '.join(out))
print('--- plans verticaux face a la camera (le long de l axe) : s = le long de l axe, h = hauteur')
for t in (0,2,4,6,8):
    out=[]
    for u,v in ((724,545),(750,505),(776,478),(800,440),(828,415)):
        C,d=ray(p,u,v);o=(O[0]+tr[0]*t,O[1]+tr[1]*t)
        k=((o[0]-C[0])*tr[0]+(o[1]-C[2])*tr[1])/(d[0]*tr[0]+d[2]*tr[1]);P=add(C,d,k)
        s=(P[0]-o[0])*ax[0]+(P[2]-o[1])*ax[1];m=haut(P[0],P[2])
        out.append('s=%.1f h=%.1f laser=%s'%(s,P[1]-hat(P[0],P[2]),m and round(m,1)))
    print('t=%s'%t,' | '.join(out))
print('--- projection du pignon du 521 mesure par le laser')
for s in (0,1):
  for t,h in ((0,6.6),(2,8.8),(4,11),(6,9.2),(7.5,7.2)):
    x,z=O[0]+ax[0]*s+tr[0]*t,O[1]+ax[1]*s+tr[1]*t
    print('s=%s t=%s h=%s -> colonne %.0f ligne %.0f'%(s,t,h,*proj(p,(x,hat(x,z)+h,z))))
print('--- hauteurs laser juste derriere les faces rue du 521, et leur place sur la photo')
for inset in (0.3,0.8,1.5):
  for nom,(a,b) in (('A',((769.7,13.1),(769.9,11.0))),('B',((769.9,11.0),(773.4,6.3)))):
    L=math.dist(a,b);t=((b[0]-a[0])/L,(b[1]-a[1])/L);inn=(-t[1],t[0])
    out=[]
    for k in range(int(L/0.75)+1):
        x,z=a[0]+t[0]*k*0.75+inn[0]*inset,a[1]+t[1]*k*0.75+inn[1]*inset
        h=haut(x,z);u,v=proj(p,(x,hat(x,z)+h,z));out.append('h=%.1f(%.0f,%.0f)'%(h,u,v))
    print(inset,nom,' '.join(out))
print('--- crete projetee sur un plan 1 m derriere la face B')
a,b=(769.9,11.0),(773.4,6.3);L=math.dist(a,b);t=((b[0]-a[0])/L,(b[1]-a[1])/L);n=(-t[1],t[0]);o=(a[0]+n[0],a[1]+n[1])
for u,v in ((720,548),(742,528),(768,490),(786,478),(800,448),(830,415),(850,405)):
    C,d=ray(p,u,v);k=((o[0]-C[0])*n[0]+(o[1]-C[2])*n[1])/(d[0]*n[0]+d[2]*n[1]);P=add(C,d,k)
    print((u,v),'u=%.2f h=%.2f'%((P[0]-o[0])*t[0]+(P[2]-o[1])*t[1],P[1]-hat(P[0],P[2])),'plan',[round(P[0],1),round(P[2],1)])
print('origine',[round(o[0],2),round(o[1],2)],'direction',[round(t[0],3),round(t[1],3)])
