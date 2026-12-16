import unreal
m=unreal.EditorAssetLibrary.load_asset('/Game/Meshes/Tripo/M_Rempart_Calcaire'); L=unreal.MaterialEditingLibrary
n=L.get_material_property_input_node(m,unreal.MaterialProperty.MP_BASE_COLOR); n.set_editor_property('constant',unreal.LinearColor(0.26,0.23,0.18,1)); L.recompile_material(m); unreal.EditorAssetLibrary.save_loaded_asset(m); unreal.log_warning('LQM rempart %s'%n.get_editor_property('constant'))
