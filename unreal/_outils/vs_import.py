import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
EAL=unreal.EditorAssetLibrary; mgr=unreal.InterchangeManager.get_interchange_manager_scripted(); eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
ld=lambda n: EAL.load_asset('/Game/Materials/'+n)
MS={'sol':'MI_Beton_Trottoir','herbe':'MI_Herbe','sable':'MI_Sable','place':'MI_Beton_Trottoir','route':'MI_Asphalte_Stylise','trottoir':'MI_Beton_Trottoir'}
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l=='Ville_Sol': eas.destroy_actor(a)
    if l.startswith('Voirie'): a.set_actor_location(unreal.Vector(0,0,2),False,False)
if EAL.does_directory_exist('/Game/VilleSol'): EAL.delete_directory('/Game/VilleSol')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
res=mgr.import_asset('/Game/VilleSol/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/VilleSol.glb'),pr)
sm=[x for x in res if isinstance(x,unreal.StaticMesh)][0]
for i,s in enumerate(sm.static_materials):
    n=str(s.material_slot_name)
    if n in MS: sm.set_material(i,ld(MS[n]))
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
ns=sm.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',True); sm.set_editor_property('nanite_settings',ns)
EAL.save_loaded_asset(sm)
act=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); act.set_actor_label('Ville_Sol'); act.static_mesh_component.set_static_mesh(sm)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
print('LQM vs ok',[(str(s.material_slot_name),sm.get_material(i).get_name()) for i,s in enumerate(sm.static_materials)])
