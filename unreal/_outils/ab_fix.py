import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Abords'):
        unreal.log('LQM T loc %s rot %s sc %s'%(a.get_actor_location(),a.get_actor_rotation(),a.get_actor_scale3d()))
        a.set_actor_scale3d(unreal.Vector(100,100,100)); o,e=a.get_actor_bounds(False); unreal.log('LQM B %s %s'%(o,e))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
