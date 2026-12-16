import unreal,json,math
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
J=lambda f:json.load(open(ROOT+'boulogne-quais/src/'+f,encoding='utf-8'))
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
W=unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).get_editor_world()
acts=eas.get_all_level_actors()
for a in acts:
    if a.get_actor_label().startswith('Cam_Controle'): eas.destroy_actor(a)
IGN=[a for a in acts if a.get_actor_label().startswith(('Bati_Reel','Naus','Plage','PCG_','Mobilier','Bordures','Decor','Mer_','Cam_'))]
def ground(X,Y,Zmax=8000):
    hits=unreal.SystemLibrary.line_trace_multi(W,unreal.Vector(X,Y,Zmax),unreal.Vector(X,Y,-3000),unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,True,IGN,unreal.DrawDebugTrace.NONE,True)
    hits=hits[1] if isinstance(hits,tuple) else hits
    for h in (hits or []):
        d=h.to_tuple(); a=[v for v in d if isinstance(v,unreal.Actor)]; vs=[v for v in d if isinstance(v,unreal.Vector)]
        cl=a[0].get_class().get_name() if a else ''; lb=a[0].get_actor_label() if a else ''
        if lb.startswith('Ville_Sol') or 'Landscape' in cl or lb.startswith('Voirie') or lb.startswith('Acc') or lb.startswith('Abords'): return vs[1].z
    rl=J('relief-ign.json'); NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=rl['altitudeCm']; Gf=lambda j,i:A[j*NX+i]
    x=(X+6800)/100.; z=(Y-11300)/100.; fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-3 or fz>=NZ-3: return None
    i=int(fx//2)*2; j=int(fz//2)*2; u=(fx-i)/2.0; v=(fz-j)/2.0
    ha=Gf(j,i); hb=Gf(j,i+2); hc=Gf(j+2,i+2); hd=Gf(j+2,i)
    return ha+(hb-ha)*u+(hc-hb)*v if u>=v else ha+(hc-hd)*u+(hd-ha)*v
def cam(n,X,Y,tx,ty,tz_off=0,note=''):
    g=ground(X,Y); assert g is not None,'pas de sol sous la camera %s'%n
    Z=g+170.0
    yaw=math.degrees(math.atan2(ty-Y,tx-X))
    a=eas.spawn_actor_from_class(unreal.CameraActor,unreal.Vector(X,Y,Z)); a.set_actor_label('Cam_Controle_%s'%n)
    a.set_actor_rotation(unreal.Rotator(0,-2,yaw),False)   # roll, pitch, yaw
    unreal.log('LQM cam %s (%.0f,%.0f,%.0f) yaw=%.0f sol=%.0f %s'%(n,X,Y,Z,yaw,g,note))
# 1) parvis de Nausicaa : 35 m devant l'entree, face aux vitrages
Yw=1.195; Out=(math.sin(Yw),math.cos(Yw)); D0=(2770.,-2015.)
cam(1,D0[0]+Out[0]*3500,D0[1]+Out[1]*3500,D0[0],D0[1],note='parvis')
# 2) rue residentielle proche des platanes reels
carte=J('carte.json'); trees=J('details-carte.json')['trees']
U=lambda x,z:(100*x-6800,100*z+11300)
best=None
for kind,w,name,pts in carte['roads']:
    if kind!='residential': continue
    for i in range(len(pts)-1):
        mx=(pts[i][0]+pts[i+1][0])/2; mz=(pts[i][1]+pts[i+1][1])/2
        d=min(math.hypot(mx-t[0],mz-t[1]) for t in trees)
        if best is None or d<best[0]: best=(d,name,pts[i],pts[i+1],w)
d,name,p0,p1,w=best; ux,uz=p1[0]-p0[0],p1[1]-p0[1]; L=math.hypot(ux,uz); ux/=L; uz/=L
nx,nz=-uz,ux; off=w/2+2.0   # sur le trottoir (2 m au-dela du bord de chaussee)
cx,cz=p0[0]-ux*12+nx*off,p0[1]-uz*12+nz*off
X,Y=U(cx,cz); TX,TY=U(cx+ux*40,cz+uz*40)
cam(2,X,Y,TX,TY,note='rue %s, platane a %.0f m'%(name,d))
# 3) quai face aux bateaux : point sur le quai vu depuis le bateau, camera tournee vers lui
boats=[a for a in acts if a.get_actor_label().startswith('Decor_peche')]
b=boats[0].get_actor_location(); done=False
for r in (1800,2600,3400,4400,5600):
    for k in range(16):
        ang=k*math.pi/8; X=b.x+r*math.cos(ang); Y=b.y+r*math.sin(ang); g=ground(X,Y)
        if g is not None and g>20 and not done:   # au-dessus de l'eau (niveau -115)
            cam(3,X,Y,b.x,b.y,note='quai, bateau a %.0f m'%(r/100)); done=True
assert done,'quai introuvable'
# 4) voitures garees : a 8 m d'une citadine, en regardant la bordure
vc=[a for a in acts if a.get_actor_label()=='PCG_Voitures_garees'][0].get_components_by_class(unreal.HierarchicalInstancedStaticMeshComponent)[0]
tr=vc.get_instance_transform(12,True); lc=tr.translation; fwd=tr.rotation.rotator().yaw
ang=math.radians(fwd+90); X=lc.x+800*math.cos(ang); Y=lc.y+800*math.sin(ang)
cam(4,X,Y,lc.x,lc.y,note='voiture garee')
# 5) PlayerStart : terre ferme, 15 m devant le pied des gradins (s=27 m -> s=42 m), face au batiment ; sol reel + 100
pss=[a for a in eas.get_all_level_actors() if isinstance(a,unreal.PlayerStart)]
for extra in pss[1:]: eas.destroy_actor(extra)
sx,sy=D0[0]+Out[0]*4200,D0[1]+Out[1]*4200; gs=ground(sx,sy); assert gs is not None,'pas de sol au PlayerStart'
yaws=math.degrees(math.atan2(-Out[1],-Out[0]))
ps=pss[0] if pss else eas.spawn_actor_from_class(unreal.PlayerStart,unreal.Vector(sx,sy,gs+100))
ps.set_actor_location(unreal.Vector(sx,sy,gs+100),False,False); ps.set_actor_rotation(unreal.Rotator(0,0,yaws),False)
unreal.log('LQM playerstart (%.0f,%.0f,%.0f) yaw=%.0f sol=%.0f doublons_supprimes=%d cree=%s'%(sx,sy,gs+100,yaws,gs,max(len(pss)-1,0),not pss))
cam(5,sx,sy,D0[0],D0[1],note='depuis le PlayerStart')
# 6) passage pieton reel (dans le Landscape) : camera a 8 m en amont sur le trottoir, Z=sol+180 (C++), vue le long de la rue
vcomp=[a for a in acts if a.get_actor_label()=='PCG_Voitures_garees'][0].get_components_by_class(unreal.HierarchicalInstancedStaticMeshComponent)[0]
cars=[vcomp.get_instance_transform(i,True).translation for i in range(vcomp.get_instance_count())]
roads=[(w,pts) for kind,w,name,pts in carte['roads']]
inl=lambda x,z:-185<x<319 and -364.5<z<139.5
best=None
for x,z,al,w in J('details-carte.json')['crossings']:
    if not inl(x,z): continue
    bd=None
    for rw,pts in roads:
        for i in range(len(pts)-1):
            x1,z1=pts[i]; x2,z2=pts[i+1]; L=math.hypot(x2-x1,z2-z1)
            if L<1e-6: continue
            t=max(0,min(1,((x-x1)*(x2-x1)+(z-z1)*(z2-z1))/L**2)); d=math.hypot(x-(x1+t*(x2-x1)),z-(z1+t*(z2-z1)))
            if bd is None or d<bd[0]: bd=(d,(x2-x1)/L,(z2-z1)/L)
    if bd is None or bd[0]>25: continue
    X0,Y0=U(x,z); n=[c for c in cars if math.hypot(c.x-X0,c.y-Y0)<3500]
    if len(n)<2 or ground(X0,Y0) is None: continue
    sc=-len(n)
    if best is None or sc<best[0]: best=(sc,X0,Y0,bd[1],bd[2],w,n)
sc,X0,Y0,dx,dz,w,n=best
px,pz=-dz,dx   # normale a la rue (dans le repere prototype ; U() garde les memes axes x,y=z)
done=False
for sg in (1,-1):                       # sens de marche, puis cote du trottoir (cote d'une voiture garee)
    for sd in (1,-1):
        cx=X0-sg*dx*800+sd*px*(w/2+1)*100; cy=Y0-sg*dz*800+sd*pz*(w/2+1)*100
        if ground(cx,cy) is not None and not done:
            side=sum((c.x-X0)*px+(c.y-Y0)*pz for c in n)*sd
            if side>0 or (sg==-1 and sd==-1):
                cam(6,cx,cy,X0+sg*dx*1500,Y0+sg*dz*1500,note='passage pieton (%d voitures a <35 m), vue le long de la rue'%len(n)); done=True
assert done,'cam6 non placee'
a7=math.radians(113+55)
cam(7,2989,11137,2989+math.cos(a7)*1000,11137+math.sin(a7)*1000,note='port vers la cote de droite')
# Nausicaa : 4 vues de controle (8 cote ouest, 9 arriere, 10 cote est, 11H vue aerienne)
Rt=(Out[1],-Out[0]); C=(D0[0]-Out[0]*4000,D0[1]-Out[1]*4000)
cam(8,C[0]+Rt[0]*9000,C[1]+Rt[1]*9000,C[0],C[1],note='nausicaa flanc droit')
cam(9,C[0]-Out[0]*8500,C[1]-Out[1]*8500,C[0],C[1],note='nausicaa arriere')
cam('B',C[0]-Rt[0]*9000,C[1]-Rt[1]*9000,C[0],C[1],note='nausicaa flanc gauche')
g=ground(C[0]+Out[0]*9000,C[1]+Out[1]*9000)
a=eas.spawn_actor_from_class(unreal.CameraActor,unreal.Vector(C[0]+Out[0]*9000,C[1]+Out[1]*9000,(g or 1000)+7500)); a.set_actor_label('Cam_Controle_CH')
a.set_actor_rotation(unreal.Rotator(0,-38,math.degrees(math.atan2(-Out[1],-Out[0]))),False)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
