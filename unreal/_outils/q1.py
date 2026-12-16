import unreal
EAL=unreal.EditorAssetLibrary
for n in ['MI_B_R0','MI_B_R3','MI_B_RT','MI_B_F0','MI_Naus_Pierre_Stylise','MI_Calcaire']:
    m=EAL.load_asset('/Game/Materials/'+n)
    if not m: unreal.log('LQM %s absent'%n); continue
    try:
        p=m.get_editor_property('parent'); unreal.log('LQM %s parent=%s'%(n,p.get_path_name()))
        for v in m.get_editor_property('vector_parameter_values'): unreal.log('LQM   V %s %s'%(v.parameter_info.name,v.parameter_value))
        for v in m.get_editor_property('scalar_parameter_values'): unreal.log('LQM   S %s %s'%(v.parameter_info.name,v.parameter_value))
        for v in m.get_editor_property('texture_parameter_values'): unreal.log('LQM   T %s %s'%(v.parameter_info.name,v.parameter_value.get_name() if v.parameter_value else None))
    except Exception as e: unreal.log('LQM %s %s'%(n,e))
