import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
master=EAL.load_asset('/Game/Materials/M_LQ_Surface')
def lin(h): return tuple((int(h[i:i+2],16)/255.)**2.2 for i in (1,3,5))
def mi(name,alb,nrm,tile,col,gain,rough):
    p='/Game/Materials/'+name
    m=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(name,'/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
    m.set_editor_property('parent',master)
    L.set_material_instance_texture_parameter_value(m,'Albedo',EAL.load_asset('/Game/Textures/T_'+alb)); L.set_material_instance_texture_parameter_value(m,'Normal',EAL.load_asset('/Game/Textures/T_'+nrm))
    L.set_material_instance_scalar_parameter_value(m,'TileCm',tile); L.set_material_instance_scalar_parameter_value(m,'Roughness',rough); L.set_material_instance_scalar_parameter_value(m,'NormalStrength',0.8)
    L.set_material_instance_vector_parameter_value(m,'Tint',unreal.LinearColor(*[c*gain for c in col],1))
    L.update_material_instance(m); EAL.save_loaded_asset(m); return m
M={
 'sable':EAL.load_asset('/Game/Materials/MI_Sable'),
 'sable_humide':mi('MI_Plage_SableHumide','sable','sable_n',400,(0.42,0.36,0.30),1.0,0.35),
 'ecume':mi('MI_Plage_Ecume','sable','sable_n',200,lin('#e8f5eb'),1.4,0.3),
 'galets':mi('MI_Plage_Galets','roche','roche_n',120,(0.8,0.78,0.74),1.0,0.55),   # slot absent du GLB actuel (pas de donnee reelle)
 'cabine':mi('MI_Plage_Cabine','calcaire','calcaire_n',150,lin('#e2e4df'),1.2,0.6),
 'cabine_toit':mi('MI_Plage_CabineToit','ardoise','ardoise_n',160,lin('#185cab'),2.0,0.6),
 'digue_bois':mi('MI_Plage_DigueBois','ecorce','ecorce_n',100,lin('#b77a42'),2.0,0.7),
}
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
if EAL.does_directory_exist('/Game/Plage'): EAL.delete_directory('/Game/Plage')
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
pr=unreal.ImportAssetParameters(); pr.is_automated=True
res=mgr.import_asset('/Game/Plage/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Plage.glb'),pr)
sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
for i,s in enumerate(sm.static_materials):
    n=str(s.material_slot_name)
    if n in M: sm.set_material(i,M[n])
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
EAL.save_loaded_asset(sm)
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    if a.get_actor_label()=='Plage_Reel': eas.destroy_actor(a)
act=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); act.set_actor_label('Plage_Reel'); act.static_mesh_component.set_static_mesh(sm)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM plage ok %s"%[str(s.material_slot_name) for s in sm.static_materials])
