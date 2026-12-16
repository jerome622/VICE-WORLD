import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if n.startswith(('Cam_','Bati_Reel','HV_','Bordures','Marquages','Decor_','PCG_','Mer_','Naus_Neuf')): continue
    o,e=a.get_actor_bounds(False)
    ms=[]
    c=a.get_component_by_class(unreal.StaticMeshComponent)
    if c: ms=[ (m.get_name() if m else None) for m in c.get_materials()][:6]
    unreal.log('LQM B %s | %s | c=(%.0f,%.0f,%.0f) e=(%.0f,%.0f,%.0f) %s'%(n[:30],a.get_class().get_name(),o.x,o.y,o.z,e.x,e.y,e.z,ms))
