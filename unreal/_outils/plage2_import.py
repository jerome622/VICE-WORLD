import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
EAL=unreal.EditorAssetLibrary; mgr=unreal.InterchangeManager.get_interchange_manager_scripted(); eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
ab=[a for a in eas.get_all_level_actors() if a.get_actor_label().startswith('Abords')]
unreal.log('LQM abords actors %s'%[a.get_actor_label() for a in ab])
old=None
for a in ab:
    sm=a.static_mesh_component.static_mesh
    if sm and not sm.get_path_name().startswith('/Game/AbordsPlage'):
        if old is None or len(sm.static_materials)>len(old[1].static_materials): old=(a,sm)
a,osm=old; unreal.log('LQM old %s %s slots %d'%(a.get_actor_label(),osm.get_path_name(),len(osm.static_materials)))
om={str(s.material_slot_name):osm.get_material(i) for i,s in enumerate(osm.static_materials)}
if EAL.does_directory_exist('/Game/AbordsPlage'): EAL.delete_directory('/Game/AbordsPlage')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
r=mgr.import_asset('/Game/AbordsPlage/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/AbordsPlage.glb'),pr)
nsm=[x for x in r if isinstance(x,unreal.StaticMesh)][0]
hum=EAL.load_asset('/Game/Materials/MI_Sable_Humide'); miss=[]
for i,s in enumerate(nsm.static_materials):
    n=str(s.material_slot_name)
    m=hum if n=='humide' else om.get(n)
    if m: nsm.set_material(i,m)
    else: miss.append(n)
unreal.log('LQM slots new %d old %d manquants %s'%(len(nsm.static_materials),len(om),miss))
nsm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
EAL.save_loaded_asset(nsm)
ob=a.get_actor_bounds(False); a.static_mesh_component.set_static_mesh(nsm); nb=a.get_actor_bounds(False)
unreal.log('LQM bounds old %s new %s'%(ob,nb))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
