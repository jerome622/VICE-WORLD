import unreal,glob,os
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
EAL=unreal.EditorAssetLibrary; eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('HV_'): eas.destroy_actor(a)
for d in ('/Game/HauteVille',):
    if EAL.does_directory_exist(d): EAL.delete_directory(d)
pr=unreal.ImportAssetParameters(); pr.is_automated=True
M={k:EAL.load_asset('/Game/Materials/MI_B_'+k) for k in ['F0','F1','F2','F3','F4','R0','R1','R2','R3','R4','RT']}; M['herbe']=EAL.load_asset('/Game/Materials/MI_Herbe')
n=0
for kind in ('HVSol','HVBati'):
    for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/%s_*.glb'%kind)):
        res=mgr.import_asset('/Game/HauteVille/',unreal.InterchangeManager.create_source_data(f),pr)
        sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
        for i,s_ in enumerate(sm.static_materials):
            m=M.get(str(s_.material_slot_name))
            if m: sm.set_material(i,m)
        sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
        ns=sm.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',True); sm.set_editor_property('nanite_settings',ns)
        EAL.save_loaded_asset(sm)
        a=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); a.set_actor_label('HV_%s_%s'%(kind[2:],os.path.basename(f)[len(kind)+1:-4])); a.static_mesh_component.set_static_mesh(sm); n+=1
        if n%40==0: unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True); unreal.log('LQM hv %d'%n)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM hv import ok %d'%n)
