import unreal
EAL=unreal.EditorAssetLibrary
for n in ('MI_Paves','MI_Sable','MI_Beton_Trottoir','MI_Naus_Pierre_Stylise','MI_Terre','MI_Herbe'):
    m=EAL.load_asset('/Game/Materials/'+n)
    unreal.log('LQM M %s parent=%s sc=%s vec=%s tex=%s'%(n,m.get_editor_property('parent').get_name(),[(p.parameter_info.name,round(p.parameter_value,2)) for p in m.scalar_parameter_values],[(p.parameter_info.name,tuple(round(x,2) for x in (p.parameter_value.r,p.parameter_value.g,p.parameter_value.b))) for p in m.vector_parameter_values],[(p.parameter_info.name,p.parameter_value.get_name()) for p in m.texture_parameter_values]))
