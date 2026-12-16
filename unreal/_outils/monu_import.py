import unreal,glob,os,json
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
EAL=unreal.EditorAssetLibrary; L=unreal.MaterialEditingLibrary; eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    lb=a.get_actor_label()
    if lb.startswith('Monu_') or lb.startswith('Cam_Controle_HV'): eas.destroy_actor(a)
if EAL.does_directory_exist('/Game/Monuments'): EAL.delete_directory('/Game/Monuments')
sea=[x for x in eas.get_all_level_actors() if x.get_actor_label()=='Mer_Manche']
EAL.delete_asset('/Game/Materials/MI_Douve') if EAL.does_asset_exist('/Game/Materials/MI_Douve') else None
MM={'PI':'MI_B_Corniche','AR':'MI_B_R0','HE':'MI_Herbe'}
SEA=sea[0].get_component_by_class(unreal.StaticMeshComponent).get_material(0) if sea else None
pr=unreal.ImportAssetParameters(); pr.is_automated=True
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Monu_*.glb')):
    res=mgr.import_asset('/Game/Monuments/',unreal.InterchangeManager.create_source_data(f),pr)
    sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
    for i,s_ in enumerate(sm.static_materials):
        m=MM.get(str(s_.material_slot_name))
        if m: sm.set_material(i,EAL.load_asset('/Game/Materials/'+m))
        elif str(s_.material_slot_name)=='EA' and SEA: sm.set_material(i,SEA)
    sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    EAL.save_loaded_asset(sm)
    a=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); a.set_actor_label('Monu_'+os.path.basename(f)[5:-4]); a.static_mesh_component.set_static_mesh(sm)
    unreal.log('LQM monu %s'%a.get_actor_label())
cams=json.load(open(ROOT+'_outils/ign/hvcams.json'))
for k,(p0,p1) in cams.items():
    c=eas.spawn_actor_from_class(unreal.CameraActor,unreal.Vector(*p0)); c.set_actor_label('Cam_Controle_'+k)
    c.set_actor_rotation(unreal.MathLibrary.find_look_at_rotation(unreal.Vector(*p0),unreal.Vector(*p1)),False)
unreal.EditorLevelLibrary.save_current_level(); unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM monu import ok')
