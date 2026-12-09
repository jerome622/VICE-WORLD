import json,array,math
a=json.load(open('anomalies.json',encoding='utf8'));caps=json.load(open('captures/liste.json',encoding='utf8'))
walls=json.load(open('F:/VICE-WORLD/public/data/boulogne/monuments.json',encoding='utf8'))['walls']
def dist(x,z):
    m=1e9
    for w in walls:
        ax,az,bx,bz=w[:4];dx,dz=bx-ax,bz-az;t=max(0,min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz or 1)));m=min(m,math.hypot(x-ax-dx*t,z-az-dz*t))
    return m
# type : (nom, gravité de 1 à 3, origine, cause, correction)
T={'surfaces_confondues':('surfaces superposées au même niveau',1,'surface ajoutée','deux voies ou un disque de carrefour dessinés à la même hauteur : scintillement et taches','un seul fond de carrefour découpé, plus de recouvrement'),
'terrain_traverse':('terrain qui traverse le sol',1,'maillage','bandes de rue en grands rectangles droits sur un terrain en triangles de 5 m','découper les bandes selon les triangles du terrain'),
'surface_flottante':('sol flottant (plus de 27 cm)',1,'maillage','même cause : le rectangle passe au-dessus d un creux','idem'),
'pieds_decales':('pieds ou roues au mauvais niveau',2,'surface ajoutée','la hauteur de marche est calculée à part du dessin','calculer la marche sur les mêmes surfaces que le dessin'),
'marche':('différence de hauteur brutale (plus de 8 cm sur 50 cm)',2,'maillage','bords de trottoir voulus (12 cm) et vraies cassures au-delà','garder les bordures réelles, corriger le reste après le maillage'),
'trottoir_dans_porte':('trottoir remonté contre les façades',2,'surface ajoutée','trottoir de 17 cm ajouté automatiquement jusqu au mur, portes posées au niveau du terrain','sol de façade à façade en Vieille Ville, ou seuils au niveau du trottoir (à vérifier sur photos)'),
'terrain_creux':('terrain trop bas (plus de 30 cm)',2,'terrain','grille de 5 m : le mur du rempart devient une pente','relief plus fin près des remparts, coupé au droit des murs'),
'terrain_bosse':('terrain trop haut (plus de 30 cm)',2,'terrain','même cause','idem'),
'relief_imprecis':('relief inexact (10 à 30 cm)',2,'terrain','altitudes du jeu tous les 5 m, trop espacées','altitudes IGN laser à 1 ou 2,5 m dans les remparts'),
'ondulation':('rue qui ondule (plus de 12 cm sur 4 m)',2,'terrain','cassures entre triangles de 5 m','relief plus fin puis profil en long lissé'),
'devers':('rue penchée en travers (plus de 6 %)',3,'terrain','même cause','profil en travers plat par rue')}
res={}
for g in a['groupes']:
    n,grav,orig,cause,corr=T[g['type']]
    g['rempart']=sum(dist(x,z)<8 for x,z in g['tous'])/len(g['tous'])>0.5
    r=res.setdefault(g['type'],[0,0]);
    for x,z in g['tous']: r[dist(x,z)<8]+=1
L=['# Inventaire des anomalies de sol (une ligne par type et par rue)','','Gravité : 1 forte, 2 moyenne, 3 faible. « points » = nombre de relevés en défaut (grille de 0,5 m, 1 m pour le terrain).','']
for t,(n,grav,orig,cause,corr) in sorted(T.items(),key=lambda k:k[1][1]):
    gs=[g for g in a['groupes'] if g['type']==t]
    if not gs: continue
    L+=[f'## {n} (gravité {grav})','',f'Origine : {orig}. Cause probable : {cause}. Correction : {corr}.','','| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |','|---|---|---|---|---|---|---|']
    for g in gs:
        c=[k['nom'] for k in caps if k['type']==t and k['rue']==g['rue']]
        v=f"{g['pire']*100:.0f} %" if t=='devers' else f"{g['pire']:.2f} m"
        L.append(f"| {g['rue']} | {', '.join(g['secteurs'])} | {'rempart' if g['rempart'] else 'ville'} | {g['points']} | {v} | {g['x']:.0f} ; {g['z']:.0f} | {', '.join(f'[{k}](captures/{k}.jpg)' for k in c) or '—'} |")
    L.append('')
open('INVENTAIRE.md','w',encoding='utf8').write('\n'.join(L))
print({k:{'ville':v[0],'rempart':v[1]} for k,v in res.items()},len(a['groupes']),a['area'])
# quel gain avec un relief plus fin ? (rues de la ville, hors bande des remparts)
d=array.array('f',open('lidar-mnt.bil','rb').read())
def lid(x,z):
    u=max(0,min(922.99,(x-480)*2-.5));v=max(0,min(1054.99,(z+200)*2-.5));i,j=int(u),int(v);p,q=u-i,v-j;h=lambda c,r:d[r*924+c]
    return (h(i,j)*(1-p)+h(i+1,j)*p)*(1-q)+(h(i,j+1)*(1-p)+h(i+1,j+1)*p)*q
def grid(step,x,z):
    i,j=math.floor(x/step),math.floor(z/step);p,q=x/step-i,z/step-j;h=lambda c,r:lid(c*step,r*step)
    if p+q<=1: return h(i,j)+(h(i+1,j)-h(i,j))*p+(h(i,j+1)-h(i,j))*q
    return h(i+1,j+1)+(h(i,j+1)-h(i+1,j+1))*(1-p)+(h(i+1,j)-h(i+1,j+1))*(1-q)
pts=[(x,z) for g in a['groupes'] if g['type'] in ('trottoir_dans_porte','relief_imprecis','marche') for x,z in g['tous'][::12] if dist(x,z)>12]
for s in (5,2.5,1):
    e=sorted(abs(grid(s,x,z)-lid(x,z)) for x,z in pts);print('pas',s,'m : 95e centile',round(e[int(len(e)*.95)],3),'max',round(e[-1],2),len(e))
