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
 'disque_bleu':mi('MI_Naus_DisqueBleu','enduit','enduit_n',400,lin('#30678a'),1.6,0.35),       # bleu de l'emblem du JS
 'pierre_facettes':mi('MI_Naus_PierreFacettes','calcaire','calcaire_n',150,lin('#c5b49a'),1.25,0.7),  # couleur 'facet' du JS
 'meneaux_blancs':mi('MI_Naus_MeneauxBlancs','enduit','enduit_n',200,lin('#e4e6e1'),1.4,0.55),    # blanc mat
 'dallage_parvis':mi('MI_Naus_DallageParvis','dalles','dalles_n',150,lin('#93948f'),0.8,0.75),    # gris fonce
 'dallage_bandes':mi('MI_Naus_DallageBandes','dalles','dalles_n',150,lin('#deddd1'),1.6,0.7),     # bandes pales
}
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
if EAL.does_directory_exist('/Game/NausDetails'): EAL.delete_directory('/Game/NausDetails')
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
pr=unreal.ImportAssetParameters(); pr.is_automated=True
res=mgr.import_asset('/Game/NausDetails/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/NausDetails.glb'),pr)
sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
for i,s in enumerate(sm.static_materials):
    n=str(s.material_slot_name)
    if n in M: sm.set_material(i,M[n])
# decor visuel : pas de collision complexe (le parvis/la facade existants gardent la leur)
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
EAL.save_loaded_asset(sm)
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    if a.get_actor_label()=='Naus_Details': eas.destroy_actor(a)
act=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); act.set_actor_label('Naus_Details'); act.static_mesh_component.set_static_mesh(sm)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM naus_details ok %s"%[str(s.material_slot_name) for s in sm.static_materials])
