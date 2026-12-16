import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
mgr=unreal.InterchangeManager.get_interchange_manager_scripted(); eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
ld=lambda n: EAL.load_asset('/Game/Materials/'+n)
# fond turquoise clair
p='/Game/Materials/MI_Bassin_Fond'
m=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset('MI_Bassin_Fond','/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
m.set_editor_property('parent',ld('M_LQ_Stylise'))
L.set_material_instance_vector_parameter_value(m,'Tint',unreal.LinearColor(0.12,0.55,0.58,1)); L.set_material_instance_scalar_parameter_value(m,'Saturation',1.0)
L.update_material_instance(m); EAL.save_loaded_asset(m)
MAT={'fond':m,'eau':ld('M_EauBassin') or ld('M_LQ_Mer'),'mur_pierre':ld('MI_Naus_Mur'),'dalle_parvis':ld('MI_Naus_Dalle'),'marche':ld('MI_Naus_Marche'),'vitrage':ld('M_Vitre') or ld('M_LQ_Verre'),'cadre':ld('MI_Metal_Anthracite'),'roche':ld('MI_Naus_Ardoise')}
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Bassin_Phoques'): eas.destroy_actor(a)
    if a.get_actor_label().startswith('Abords'):
        sm=a.static_mesh_component.static_mesh
        inv=ld('M_Invisible'); sm.set_material(35,inv); sm.set_material(37,inv); EAL.save_loaded_asset(sm)
if EAL.does_directory_exist('/Game/Bassin'): EAL.delete_directory('/Game/Bassin')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
r=mgr.import_asset('/Game/Bassin/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Bassin.glb'),pr)
sm=[x for x in r if isinstance(x,unreal.StaticMesh)][0]
for i,s in enumerate(sm.static_materials):
    mm=MAT.get(str(s.material_slot_name))
    if mm: sm.set_material(i,mm)
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
EAL.save_loaded_asset(sm)
a=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); a.set_actor_label('Bassin_Phoques'); a.static_mesh_component.set_static_mesh(sm)
a.set_editor_property('tags',[unreal.Name('LQ_NoSafe')])
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
print('LQM bassin ok',[str(s.material_slot_name) for s in sm.static_materials])
