# DIAGNOSTIC temporaire : chalutier 0 = rouge constant ; beffroi = texture basecolor en emissif (si l'un des deux s'affiche, le probleme est dans la chaine materiau).
import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary; D='/Game/Meshes/Tripo/'
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
def mk(nm):
    if EAL.does_asset_exist(D+nm): EAL.delete_asset(D+nm)
    m=unreal.AssetToolsHelpers.get_asset_tools().create_asset(nm,D.rstrip('/'),unreal.Material,unreal.MaterialFactoryNew()); m.set_editor_property('used_with_nanite',True); return m
r=mk('M_Dbg_Rouge'); c=L.create_material_expression(r,unreal.MaterialExpressionConstant3Vector,-300,0); c.set_editor_property('constant',unreal.LinearColor(1,0,0,1)); L.connect_material_property(c,'',unreal.MaterialProperty.MP_BASE_COLOR); L.recompile_material(r); EAL.save_loaded_asset(r)
e=mk('M_Dbg_Emissif'); t=L.create_material_expression(e,unreal.MaterialExpressionTextureSample,-300,0); t.set_editor_property('texture',EAL.load_asset(D+'Beffroi_Boulogne_basecolor')); L.connect_material_property(t,'RGB',unreal.MaterialProperty.MP_EMISSIVE_COLOR); L.recompile_material(e); EAL.save_loaded_asset(e)
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l=='Tripo_Chalutier_0': a.static_mesh_component.set_material(0,r)
    if l=='Tripo_Beffroi': a.static_mesh_component.set_material(0,e)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True); unreal.log_warning('LQM dbg ok')
