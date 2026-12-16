import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
EAL=unreal.EditorAssetLibrary; mgr=unreal.InterchangeManager.get_interchange_manager_scripted(); eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label()=='Parvis_Dalles': eas.destroy_actor(a)
if EAL.does_directory_exist('/Game/ParvisDalles'): EAL.delete_directory('/Game/ParvisDalles')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
r=mgr.import_asset('/Game/ParvisDalles/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/ParvisDalles.glb'),pr)
m=[a for a in r if isinstance(a,unreal.StaticMesh)][0]
mat=EAL.load_asset('/Game/Materials/MI_Beton_Trottoir')
for i in range(len(m.static_materials)): m.set_material(i,mat)
EAL.save_loaded_asset(m)
b=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); b.set_actor_label('Parvis_Dalles'); b.static_mesh_component.set_static_mesh(m)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
print('LQM parvis ok')
