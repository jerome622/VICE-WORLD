import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if n.startswith(('Abords','Accès','Acc','Voirie')) :
        c=a.get_component_by_class(unreal.StaticMeshComponent); 
        unreal.log('LQM A %s hidden=%s'%(n,a.is_hidden_ed()))
        for i,m in enumerate(c.get_materials()):
            if not m: continue
            s=''
            if isinstance(m,unreal.MaterialInstanceConstant):
                tp=[(p.parameter_info.name,str(p.parameter_value.get_name())) for p in m.texture_parameter_values]
                vp=[(p.parameter_info.name,tuple(round(x,2) for x in (p.parameter_value.r,p.parameter_value.g,p.parameter_value.b))) for p in m.vector_parameter_values]
                s=str(tp)+str(vp)
            unreal.log('LQM  slot%d %s %s'%(i,m.get_name(),s))
