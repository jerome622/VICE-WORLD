import unreal
EAL=unreal.EditorAssetLibrary
for s in ('basecolor','normal','roughness'):
    t=EAL.load_asset('/Game/Meshes/Tripo/Chalutier_Boulogne_'+s); unreal.log_warning('LQM vt %s vt=%s mips=%s neverstream=%s'%(s,t.get_editor_property('virtual_texture_streaming'),t.get_editor_property('mip_gen_settings'),t.get_editor_property('never_stream')))
m=EAL.load_asset('/Game/Meshes/Tripo/M_Tripo_Chalutier_Boulogne')
for p in (unreal.MaterialProperty.MP_BASE_COLOR,unreal.MaterialProperty.MP_NORMAL,unreal.MaterialProperty.MP_ROUGHNESS):
    n=unreal.MaterialEditingLibrary.get_material_property_input_node(m,p); unreal.log_warning('LQM node %s sampler=%s'%(n.get_name(),n.get_editor_property('sampler_type')))
