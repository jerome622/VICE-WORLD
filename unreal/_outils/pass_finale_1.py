# Passe finale 1 : (a) sol de remplissage sous la Haute-Ville, (b) remparts en pierre claire (slot PI vide -> gris par defaut), (c) toit blanc lisse de Nausicaa par masque de normale.
import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
EAL=unreal.EditorAssetLibrary; L=unreal.MaterialEditingLibrary
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
# (a)
for a in eas.get_all_level_actors():
    if a.get_actor_label()=='Fill_HauteVille': eas.destroy_actor(a)
if EAL.does_asset_exist('/Game/HauteVille/HVFill'): EAL.delete_asset('/Game/HauteVille/HVFill')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
sm=[x for x in mgr.import_asset('/Game/HauteVille/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/HVFill.glb'),pr) if isinstance(x,unreal.StaticMesh)][0]
for i in range(len(sm.static_materials)): sm.set_material(i,EAL.load_asset('/Game/Materials/MI_Terre'))
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
EAL.save_loaded_asset(sm)
f=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); f.set_actor_label('Fill_HauteVille'); f.static_mesh_component.set_static_mesh(sm)
# (b)
rm=[a for a in eas.get_all_level_actors() if a.get_actor_label()=='Monu_Remparts'][0].static_mesh_component.static_mesh
for i,s in enumerate(rm.static_materials):
    n=str(s.material_slot_name)
    if n=='PI': rm.set_material(i,EAL.load_asset('/Game/Materials/MI_Naus_Pierre_Stylise'))
    if n=='HE': rm.set_material(i,EAL.load_asset('/Game/Materials/MI_Terre'))
EAL.save_loaded_asset(rm)
# (c) toit : masque = saturate((Nz-0.5)*8) sur la normale de sommet ; base blanche 0.92 et rugosite 0.35 sur le masque
m=EAL.load_asset('/Game/Meshes/Tripo/M_Tripo_Nausicaa')
tb=L.get_material_property_input_node(m,unreal.MaterialProperty.MP_BASE_COLOR); tr=L.get_material_property_input_node(m,unreal.MaterialProperty.MP_ROUGHNESS)
N=L.create_material_expression(m,unreal.MaterialExpressionVertexNormalWS,-900,900)
cm=L.create_material_expression(m,unreal.MaterialExpressionComponentMask,-750,900); cm.set_editor_property('b',True); cm.set_editor_property('r',False); cm.set_editor_property('g',False)
k1=L.create_material_expression(m,unreal.MaterialExpressionConstant,-750,1000); k1.set_editor_property('r',0.5)
sub=L.create_material_expression(m,unreal.MaterialExpressionSubtract,-600,900)
k2=L.create_material_expression(m,unreal.MaterialExpressionConstant,-600,1000); k2.set_editor_property('r',8.0)
mul=L.create_material_expression(m,unreal.MaterialExpressionMultiply,-450,900)
sat=L.create_material_expression(m,unreal.MaterialExpressionSaturate,-300,900)
wh=L.create_material_expression(m,unreal.MaterialExpressionConstant3Vector,-300,700); wh.set_editor_property('constant',unreal.LinearColor(0.92,0.92,0.92,1))
rg=L.create_material_expression(m,unreal.MaterialExpressionConstant,-300,1100); rg.set_editor_property('r',0.35)
lb=L.create_material_expression(m,unreal.MaterialExpressionLinearInterpolate,-100,300)
lr=L.create_material_expression(m,unreal.MaterialExpressionLinearInterpolate,-100,600)
C=L.connect_material_expressions
C(N,'',cm,''); C(cm,'',sub,'A'); C(k1,'',sub,'B'); C(sub,'',mul,'A'); C(k2,'',mul,'B'); C(mul,'',sat,'')
C(tb,'RGB',lb,'A'); C(wh,'',lb,'B'); C(sat,'',lb,'Alpha')
C(tr,'R',lr,'A'); C(rg,'',lr,'B'); C(sat,'',lr,'Alpha')
L.connect_material_property(lb,'',unreal.MaterialProperty.MP_BASE_COLOR); L.connect_material_property(lr,'',unreal.MaterialProperty.MP_ROUGHNESS)
L.recompile_material(m); EAL.save_loaded_asset(m)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True); unreal.log_warning('LQM passe finale 1 ok')
