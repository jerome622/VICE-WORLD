import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Abords'):
        c=a.get_component_by_class(unreal.StaticMeshComponent)
        unreal.log('LQM C %s'%[(i,c.get_material(i).get_name()) for i in (0,1,2,13,14,19,54)])
