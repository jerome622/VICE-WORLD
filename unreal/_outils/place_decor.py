import unreal, json
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
EAL=unreal.EditorAssetLibrary
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
def imp(src,dest):
    sd=unreal.InterchangeManager.create_source_data(ROOT+src); pr=unreal.ImportAssetParameters(); pr.is_automated=True
    mgr.import_asset(dest,sd,pr)
imp('boulogne-quais/public/models/bateau-peche.glb','/Game/Decor/')
imp('boulogne-quais/public/models/arbre-promenade-v2.glb','/Game/Decor/')
EAL.save_directory('/Game/Decor',only_if_is_dirty=False,recursive=True)
def find(prefix):
    for a in EAL.list_assets('/Game/Decor',recursive=True):
        if '/StaticMeshes/' in a and prefix in a: return a.split('.')[0]
boat=EAL.load_asset(find('bateau')); tree=EAL.load_asset(find('arbre'))
for m,n in ((boat,'bateau'),(tree,'arbre')):
    b=m.get_bounds(); unreal.log("LQM bounds %s origin=%s ext=%s"%(n,b.origin,b.box_extent))
    bs=m.get_editor_property('body_setup'); bs.set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    EAL.save_loaded_asset(m)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Decor_'): eas.destroy_actor(a)
things=json.load(open(ROOT+'boulogne-quais/public/things.json',encoding='utf-8'))['things']
def ground(x,y):
    w=unreal.EditorLevelLibrary.get_editor_world()
    r=unreal.SystemLibrary.line_trace_single(w,unreal.Vector(x,y,8000),unreal.Vector(x,y,-2000),unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],unreal.DrawDebugTrace.NONE,True)
    return r
placed=0
for t in things:
    if t['kind'] not in ('boat','tree'): continue
    x,z=t['at'][0],t['at'][2]; ux=100*x-6800; uy=100*z+11300
    if abs(ux)>24500 or abs(uy)>24500: continue
    yaw=t.get('yaw',0)+124; sc=t.get('scale',1)
    m=boat if t['kind']=='boat' else tree
    b=m.get_bounds(); e=b.box_extent
    if t['kind']=='boat': target=1240.0*sc; S=target/(2*max(e.x,e.y)); uz=-115.0+e.z*S-100.0
    else: target=650.0*sc; S=target/(2*e.z); uz=None
    if uz is None:
        # sol : on pose l'arbre a l'altitude du relief lue dans le prototype (y = 0 -> sol) via trace
        uz=300.0
    a=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(ux,uy,uz),unreal.Rotator(0,0,yaw))
    a.set_actor_label('Decor_'+t['id']); c=a.static_mesh_component; c.set_static_mesh(m); a.set_actor_scale3d(unreal.Vector(S,S,S))
    a.set_editor_property('tags',[unreal.Name('LQ_'+t['kind'])])
    unreal.log("LQM mesh=%s vis=%s"%(a.static_mesh_component.static_mesh.get_name(), not a.is_hidden_ed()))
    unreal.log("LQM placed %s at %.0f,%.0f,%.0f S=%.2f"%(t['id'],ux,uy,uz,S)); placed+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM decor ok %d"%placed)
