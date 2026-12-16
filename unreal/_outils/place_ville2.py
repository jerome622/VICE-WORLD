import unreal,glob
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
pr=unreal.ImportAssetParameters(); pr.is_automated=True
# materiaux : paves et dalles 3x plus fins, relief de normale renforce (paves, dalles, bitume)
for nm,tile in (('MI_Paves',87.0),('MI_Dalles',107.0),('MI_Route',300.0)):
    mi=EAL.load_asset('/Game/Materials/'+nm)
    if nm!='MI_Route': L.set_material_instance_scalar_parameter_value(mi,'TileCm',tile)
    L.set_material_instance_scalar_parameter_value(mi,'NormalStrength',1.3); L.update_material_instance(mi); EAL.save_loaded_asset(mi)
# sol hors paysage (sommets abaisses sous les murs)
if EAL.does_directory_exist('/Game/VilleSol'): EAL.delete_directory('/Game/VilleSol')
res=mgr.import_asset('/Game/VilleSol/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/VilleSol.glb'),pr)
sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
MS={'sol':'MI_Dalles','herbe':'MI_Herbe','sable':'MI_Sable','place':'MI_Dalles','route':'MI_Route','trottoir':'MI_Dalles'}
for i,s in enumerate(sm.static_materials):
    n=str(s.material_slot_name)
    if n in MS: sm.set_material(i,EAL.load_asset('/Game/Materials/'+MS[n]))
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE); EAL.save_loaded_asset(sm)
# bordures 3D
if EAL.does_directory_exist('/Game/Bordures'): EAL.delete_directory('/Game/Bordures')
for a in eas.get_all_level_actors():
    lb=a.get_actor_label()
    if lb=='Ville_Sol' or lb.startswith('Bordures_'): eas.destroy_actor(a)
    elif lb.startswith('Voirie'):
        loc=a.get_actor_location(); a.set_actor_location(unreal.Vector(loc.x,loc.y,2.0),False,False); unreal.log('LQM voirie z=%.1f'%2.0)
act=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); act.set_actor_label('Ville_Sol'); act.static_mesh_component.set_static_mesh(sm)
pierre=EAL.load_asset('/Game/Materials/MI_PierreQuai'); nb=0
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Bordures_*.glb')):
    r=mgr.import_asset('/Game/Bordures/',unreal.InterchangeManager.create_source_data(f),pr)
    m=[a for a in r if isinstance(a,unreal.StaticMesh)][0]
    for i in range(len(m.static_materials)): m.set_material(i,pierre)
    EAL.save_loaded_asset(m)
    b=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); b.set_actor_label('Bordures_%d'%nb); b.static_mesh_component.set_static_mesh(m); nb+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM ville2 ok bordures=%d blocs'%nb)
