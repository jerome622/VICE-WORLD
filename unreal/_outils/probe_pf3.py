import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); acts={a.get_actor_label():a for a in eas.get_all_level_actors()}
n=acts['Tripo_Nausicaa']; sm=n.static_mesh_component.static_mesh
unreal.log_warning('LQM naus mesh=%s hidden_game=%s vis=%s scale=%s loc=%s'%(sm.get_name() if sm else None,n.is_hidden_ed() if hasattr(n,'is_hidden_ed') else '?',n.static_mesh_component.is_visible(),n.get_actor_scale3d(),n.get_actor_location()))
rm=acts['Monu_Remparts']; m=rm.static_mesh_component.static_mesh
unreal.log_warning('LQM remp slots=%s overrides=%s'%([(str(s.material_slot_name),s.material_interface.get_name() if s.material_interface else None) for s in m.static_materials],[x.get_name() if x else None for x in rm.static_mesh_component.get_materials()]))
