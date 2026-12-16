import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in unreal.get_editor_subsystem(unreal.EditorActorSubsystem).get_all_level_actors():
    c=a.get_component_by_class(unreal.StaticMeshComponent)
    if c and c.static_mesh and 'Bati_Reel' not in a.get_actor_label() and 'Mobilier' not in a.get_actor_label():
        unreal.log('LQM ACT %s | %s | hid=%s | %s'%(a.get_actor_label(),c.static_mesh.get_name(),a.is_temporarily_hidden_in_editor(),[str(m.get_name()) if m else None for m in c.get_materials()][:8]))
