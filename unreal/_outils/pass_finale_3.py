# Passe finale 3 : remparts en calcaire gris-beige clair (M_LQ_Stylise brut = blanc), Tripo_Nausicaa : mesh re-lie (reference perdue au remplacement de l'asset).
import unreal
EAL=unreal.EditorAssetLibrary; L=unreal.MaterialEditingLibrary; D='/Game/Meshes/Tripo/'
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); acts={a.get_actor_label():a for a in eas.get_all_level_actors()}
if EAL.does_asset_exist(D+'M_Rempart_Calcaire'): EAL.delete_asset(D+'M_Rempart_Calcaire')
m=unreal.AssetToolsHelpers.get_asset_tools().create_asset('M_Rempart_Calcaire',D.rstrip('/'),unreal.Material,unreal.MaterialFactoryNew()); m.set_editor_property('used_with_nanite',True)
c=L.create_material_expression(m,unreal.MaterialExpressionConstant3Vector,-300,0); c.set_editor_property('constant',unreal.LinearColor(0.26,0.23,0.18,1)); L.connect_material_property(c,'',unreal.MaterialProperty.MP_BASE_COLOR)
r=L.create_material_expression(m,unreal.MaterialExpressionConstant,-300,200); r.set_editor_property('r',0.9); L.connect_material_property(r,'',unreal.MaterialProperty.MP_ROUGHNESS)
L.recompile_material(m); EAL.save_loaded_asset(m)
rm=acts['Monu_Remparts'].static_mesh_component.static_mesh
for i,s in enumerate(rm.static_materials):
    if str(s.material_slot_name)=='PI': rm.set_material(i,m)
EAL.save_loaded_asset(rm)
n=acts['Tripo_Nausicaa']; unreal.log_warning('LQM naus mesh avant=%s'%n.static_mesh_component.static_mesh)
n.static_mesh_component.set_static_mesh(EAL.load_asset(D+'SM_Nausicaa_Tripo')); unreal.log_warning('LQM naus mesh apres=%s scale=%s'%(n.static_mesh_component.static_mesh.get_name(),n.get_actor_scale3d()))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True); unreal.log_warning('LQM passe finale 3 ok')
