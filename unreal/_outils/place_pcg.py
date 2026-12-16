import unreal,json,math,random
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
S=ROOT+'boulogne-quais/src/'
J=lambda f:json.load(open(S+f,encoding='utf-8'))
EAL=unreal.EditorAssetLibrary; L=unreal.MaterialEditingLibrary
rl=J('relief-ign.json'); NX,NZ=rl['shape']; ox,oz=rl['origin']; sp=rl['spacingM']; A=rl['altitudeCm']; G=lambda j,i:A[j*NX+i]
def ground(x,z):  # cm
    fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-1 or fz>=NZ-1: return 0.0
    i=int(fx); j=int(fz); u=fx-i; v=fz-j
    return float(G(j,i)*(1-u)*(1-v)+G(j,i+1)*u*(1-v)+G(j+1,i)*(1-u)*v+G(j+1,i+1)*u*v)
WORLD=None; IGN=None
def trace(X,Y,fallback):
    global WORLD
    if WORLD is None: WORLD=unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).get_editor_world()
    try:
        global IGN
        if IGN is None: IGN=[a_ for a_ in eas.get_all_level_actors() if a_.get_actor_label().startswith(('Bati_Reel','Naus','Plage','PCG_','Mobilier','Bordures','Decor','Mer_'))]
        hits=unreal.SystemLibrary.line_trace_multi(WORLD,unreal.Vector(X,Y,8000),unreal.Vector(X,Y,-3000),unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,True,IGN,unreal.DrawDebugTrace.NONE,True)
        hits=hits[1] if isinstance(hits,tuple) else hits
        for h in (hits or []):
            d=h.to_tuple(); a=[v for v in d if isinstance(v,unreal.Actor)]; vs=[v for v in d if isinstance(v,unreal.Vector)]
            lb=a[0].get_actor_label() if a else ''; cl=a[0].get_class().get_name() if a else ''
            if lb.startswith('Ville_Sol') or 'Landscape' in cl: return vs[1].z
    except Exception as e: unreal.log('LQM trace err %s'%e)
    mg=mesh_ground((X+6800)/100.,(Y-11300)/100.)
    return mg if mg is not None else fallback
def mesh_ground(x,z):  # cm ; surface exacte de Ville_Sol : quads de 4 m (pas 2 du relief), 2 triangles (a,c,b) et (a,d,c)
    fx=(x-ox)/sp; fz=(z-oz)/sp
    if fx<0 or fz<0 or fx>=NX-3 or fz>=NZ-3: return None
    i=int(fx//2)*2; j=int(fz//2)*2; u=(fx-i)/2.0; v=(fz-j)/2.0
    ha=G(j,i); hb=G(j,i+2); hc=G(j+2,i+2); hd=G(j+2,i)
    return ha+(hb-ha)*u+(hc-hb)*v if u>=v else ha+(hc-hd)*u+(hd-ha)*v
U=lambda x,z:(100*x-6800,100*z+11300)
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('PCG_'): eas.destroy_actor(a)
def hism(label,mesh,mat):
    a=eas.spawn_actor_from_class(unreal.Actor,unreal.Vector(0,0,0)); a.set_actor_label(label)
    sub=unreal.get_engine_subsystem(unreal.SubobjectDataSubsystem)
    root=sub.k2_gather_subobject_data_for_instance(a)[0]
    p=unreal.AddNewSubobjectParams(parent_handle=root,new_class=unreal.HierarchicalInstancedStaticMeshComponent,blueprint_context=None)
    h,fail=sub.add_new_subobject(p)
    c=a.get_components_by_class(unreal.HierarchicalInstancedStaticMeshComponent)[0]
    c.set_static_mesh(mesh)
    if mat: c.set_material(0,mat)
    c.set_collision_enabled(unreal.CollisionEnabled.NO_COLLISION)
    return c
def T(x,y,z,s=(1,1,1),yaw=0): return unreal.Transform(unreal.Vector(x,y,z),unreal.Rotator(0,0,yaw),unreal.Vector(*s))
# 1) les 13 arbres reels (details-carte.json), positions exactes
dc=J('details-carte.json'); n_tree=0; tree_dz=[]
for k,(x,z,al) in enumerate(dc['trees']):
    mesh=EAL.load_asset('/Game/Arbres/Platane_%d/StaticMeshes/Platane_%d'%(k%3,k%3))
    X,Y=U(x,z); gz_=trace(X,Y,ground(x,z)); tree_dz.append(gz_-ground(x,z)); a=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(X,Y,gz_-10)); a.set_actor_label('PCG_Arbre_%d'%k)
    a.static_mesh_component.set_static_mesh(mesh); rr_=random.Random(100+k); a.set_actor_rotation(unreal.Rotator(0,rr_.uniform(0,360),0),False); a.set_actor_scale3d(unreal.Vector(*(3*[rr_.uniform(.85,1.15)]))); n_tree+=1
# 2) herbe et arbustes UNIQUEMENT dans les 8 zones vertes de carte.json
carte=J('carte.json'); greens=[s[1][0] for s in carte['surfaces'] if s[0]=='green']
def inside(p,x,z):
    r=p; c=False
    for i in range(len(r)-1):
        x1,z1,x2,z2=r[i][0],r[i][1],r[i+1][0],r[i+1][1]
        if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1)+x1: c=not c
    return c
B=[EAL.load_asset('/Game/Arbres/Buisson_%d/StaticMeshes/Buisson_%d'%(i,i)) for i in (0,1)]; GH=EAL.load_asset('/Game/Arbres/Herbe_0/StaticMeshes/Herbe_0')
shr=[hism('PCG_Arbustes_%d'%i,B[i],None) for i in (0,1)]; gra=hism('PCG_Herbe',GH,None)
rnd=random.Random(7); ns=ng=0
for p in greens:
    x0,z0=min(q[0] for q in p),min(q[1] for q in p); x1,z1=max(q[0] for q in p),max(q[1] for q in p)
    area=0.5*abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))
    tries=int(min(area/3.0,4000))
    for _ in range(tries):
        x=rnd.uniform(x0,x1); z=rnd.uniform(z0,z1)
        if not inside(p,x,z): continue
        X,Y=U(x,z); Z=ground(x,z)
        if rnd.random()<0.12:
            s=rnd.uniform(.85,1.15); shr[ns%2].add_instance(T(X,Y,Z+4*s,(s,s,s),rnd.uniform(0,360))); ns+=1
        else:
            s=rnd.uniform(.85,1.15); gra.add_instance(T(X,Y,Z,(s,s,s),rnd.uniform(0,360))); ng+=1
# 3) lampadaires et bornes le long des bords de voirie (curbs), cote trottoir seulement
vo=J('voirie-detaillee.json'); walks=[w[0] for w in vo['walk']]
wb=[(min(q[0] for q in w),min(q[1] for q in w),max(q[0] for q in w),max(q[1] for q in w)) for w in walks]
def on_walk(x,z):
    for w,b in zip(walks,wb):
        if b[0]<=x<=b[2] and b[1]<=z<=b[3] and inside(w,x,z): return True
    return False
cyl=EAL.load_asset('/Engine/BasicShapes/Cylinder')
mi=EAL.load_asset('/Game/Materials/MI_Stylise_Test')
L.set_material_instance_vector_parameter_value(mi,'Tint',unreal.LinearColor(0.035,0.04,0.045,1)); L.set_material_instance_scalar_parameter_value(mi,'Roughness',0.5) if False else None
L.set_material_instance_scalar_parameter_value(mi,'RoughnessOffset',-0.2); L.set_material_instance_scalar_parameter_value(mi,'Metallic',0.6); L.update_material_instance(mi); EAL.save_loaded_asset(mi)
lam=hism('PCG_Lampadaires',cyl,mi); bor=hism('PCG_Bornes',cyl,mi); lamp_arm=hism('PCG_Lampadaires_bras',cyl,mi)
candL=[];candB=[]; accL=0.0; accB=0.0
for x1,z1,x2,z2,nx,nz in vo['curbs']:
    Ln=math.hypot(x2-x1,z2-z1)
    if Ln<2: continue
    ux,uz=(x2-x1)/Ln,(z2-z1)/Ln
    for sgn in (1,-1):
        if on_walk(x1+ux*Ln/2+sgn*nx*0.8,z1+uz*Ln/2+sgn*nz*0.8): break
    else: continue
    accL+=Ln; accB+=Ln
    mx,mz=x1+ux*Ln/2+sgn*nx*0.5,z1+uz*Ln/2+sgn*nz*0.5
    if accL>=40: accL=0; candL.append((mx,mz,sgn*nx,sgn*nz))
    elif accB>=14: accB=0; candB.append((mx,mz))
# espacement mini 26 m entre lampadaires (cible 25-30 m)
keep=[]; 
for c in candL:
    if all(math.hypot(c[0]-k[0],c[1]-k[1])>=26.0 for k in keep): keep.append(c)
nl=0; nb=0; flot=0; hs=[]
for mx,mz,nx,nz in keep:
    X,Y=U(mx,mz); Z=trace(X,Y,ground(mx,mz))
    lam.add_instance(T(X,Y,Z+250,(.14,.14,5.0))); lamp_arm.add_instance(T(X-nx*60,Y-nz*60,Z+495,(.1,.1,1.2),0)); nl+=1
for mx,mz in candB:
    X,Y=U(mx,mz); g=ground(mx,mz); Z=trace(X,Y,g)
    if abs(Z-g)>10: flot+=1
    h=random.Random(int(mx*10+mz)).uniform(.82,.9)*100   # 82-90 cm
    bor.add_instance(T(X,Y,Z+h/2,(.2,.2,h/100.))); hs.append(h); nb+=1
roads=[r[0] for r in vo['road']]; rb=[(min(q[0] for q in r),min(q[1] for q in r),max(q[0] for q in r),max(q[1] for q in r)) for r in roads]
def on_road(x,z):
    for r,b in zip(roads,rb):
        if b[0]<=x<=b[2] and b[1]<=z<=b[3] and inside(r,x,z): return True
    return False
car=EAL.load_asset('/Game/Vehicules/citadine-jaune/StaticMeshes/citadine-jaune'); cars=hism('PCG_Voitures_garees',car,None)
cb=car.get_bounds().box_extent; along_y=cb.y>cb.x; CS=408.0/max(2*max(cb.x,cb.y),1.0); YAWOFF=90.0 if along_y else 180.0   # meme regle que ALQVehicle : avant du modele sur -X, longueur 4,08 m
paint=EAL.load_asset('/Game/Materials/M_Carrosserie')
for i_ in range(len(car.static_materials)): cars.set_material(i_,paint)
zmin=-cb.z
cross=[(c[0],c[1]) for c in dc['crossings']]
rc=random.Random(5); keepc=[]; accC=0.0; need=rc.uniform(15,20)
for x1,z1,x2,z2,nx,nz in vo['curbs']:
    Ln=math.hypot(x2-x1,z2-z1)
    if Ln<4: continue
    ux,uz=(x2-x1)/Ln,(z2-z1)/Ln; mx,mz=x1+ux*Ln/2,z1+uz*Ln/2
    for sgn in (1,-1):
        if on_walk(mx+sgn*nx*0.8,mz+sgn*nz*0.8): break
    else: continue
    accC+=Ln
    if accC<need: continue
    cx_,cz_=mx-sgn*nx*1.3,mz-sgn*nz*1.3
    if not on_road(cx_,cz_) or any(math.hypot(cx_-q[0],cz_-q[1])<7 for q in cross) or any(math.hypot(cx_-k[0],cz_-k[1])<15 for k in keepc): continue
    keepc.append((cx_,cz_)); accC=0; need=rc.uniform(15,20)
    X,Y=U(cx_,cz_); Z=trace(X,Y,ground(cx_,cz_))
    # sens de circulation a droite : le trottoir (cote sgn*n) doit etre a droite de l'avant du vehicule
    fx,fz=ux,uz; rx,rz=-fz,fx
    if sgn*nx*rx+sgn*nz*rz<0: fx,fz=-fx,-fz
    cars.add_instance(T(X,Y,Z+cb.z*CS,(CS,CS,CS),math.degrees(math.atan2(fz,fx))+YAWOFF))
unreal.log('LQM voitures_garees=%d ; arbres_ecart_trace_cm=%s'%(len(keepc),[round(v) for v in tree_dz]))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM pcg arbres=%d arbustes=%d herbe=%d lampadaires=%d (de %d candidats) bornes=%d hauteur_bornes=%.0f-%.0f ecart_sol_corrige=%d'%(n_tree,ns,ng,nl,len(candL),nb,min(hs),max(hs),flot))
