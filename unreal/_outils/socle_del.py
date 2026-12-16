import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label()=='Socles_Quai': eas.destroy_actor(a); unreal.log('LQM socles supprimes')
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
