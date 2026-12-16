import unreal,glob
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
marq=EAL.load_asset('/Game/Materials/MI_Marquage_Blanc')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Marquages_'): eas.destroy_actor(a)
if EAL.does_directory_exist('/Game/Marquages'): EAL.delete_directory('/Game/Marquages')
pr=unreal.ImportAssetParameters(); pr.is_automated=True; nb=0
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Marquages_*.glb')):
    r=mgr.import_asset('/Game/Marquages/',unreal.InterchangeManager.create_source_data(f),pr)
    m=[a for a in r if isinstance(a,unreal.StaticMesh)][0]
    for i in range(len(m.static_materials)): m.set_material(i,marq)
    m.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    EAL.save_loaded_asset(m); b=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); b.set_actor_label('Marquages_%d'%nb); b.static_mesh_component.set_static_mesh(m); b.static_mesh_component.set_collision_enabled(unreal.CollisionEnabled.NO_COLLISION); nb+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM marquages reimportes %d'%nb)
