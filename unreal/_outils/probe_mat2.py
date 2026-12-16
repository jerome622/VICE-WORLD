import unreal
L=unreal.MaterialEditingLibrary
for n in ('Chalutier_Boulogne','Basilique_NotreDame'):
    m=unreal.EditorAssetLibrary.load_asset('/Game/Meshes/Tripo/M_Tripo_'+n)
    for p in (unreal.MaterialProperty.MP_BASE_COLOR,unreal.MaterialProperty.MP_ROUGHNESS,unreal.MaterialProperty.MP_NORMAL):
        nd=L.get_material_property_input_node(m,p); unreal.log_warning('LQM %s %s -> %s tex=%s'%(n,p,nd.get_name() if nd else None, nd.get_editor_property('texture').get_name() if nd and nd.get_editor_property('texture') else None))
sm=unreal.EditorAssetLibrary.load_asset('/Game/Meshes/Tripo/SM_Chalutier_Boulogne'); unreal.log_warning('LQM sm mats %s'%[ (str(s.material_slot_name), s.material_interface.get_name() if s.material_interface else None) for s in sm.static_materials])
