import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l.startswith(('Naus','Bassin','Depart','Parvis','PlayerStart','Plage')) or a.get_class().get_name()=='PlayerStart':
        o=a.get_actor_location(); r=a.get_actor_rotation(); s=a.get_actor_scale3d(); b=a.get_actor_bounds(False)
        unreal.log_warning('LQM %s [%s] loc=(%.0f,%.0f,%.0f) yaw=%.1f scale=(%.2f,%.2f,%.2f) boundsC=(%.0f,%.0f,%.0f) ext=(%.0f,%.0f,%.0f)'%(l,a.get_class().get_name(),o.x,o.y,o.z,r.yaw,s.x,s.y,s.z,b[0].x,b[0].y,b[0].z,b[1].x,b[1].y,b[1].z))
