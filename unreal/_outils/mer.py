import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if n.startswith('Mer') or 'Water' in a.get_class().get_name() or 'Landscape' in a.get_class().get_name():
        o,e=a.get_actor_bounds(False); l=a.get_actor_location(); s=a.get_actor_scale3d()
        unreal.log('LQM MER %s cls=%s loc=(%.0f,%.0f,%.0f) scale=(%.1f,%.1f,%.1f) ext=(%.0f,%.0f,%.0f) zmin=%.0f zmax=%.0f'%(n,a.get_class().get_name(),l.x,l.y,l.z,s.x,s.y,s.z,e.x,e.y,e.z,o.z-e.z,o.z+e.z))
