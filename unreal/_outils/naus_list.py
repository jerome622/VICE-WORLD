import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    n=a.get_actor_label(); c=a.get_component_by_class(unreal.StaticMeshComponent)
    if not c or not c.static_mesh: continue
    o,e=a.get_actor_bounds(False)
    if abs(o.x-2770)<12000 and abs(o.y+2015)<12000 and e.x<30000:
        unreal.log('LQM N %s | %s | c=(%.0f,%.0f,%.0f) e=(%.0f,%.0f,%.0f)'%(n[:28],c.static_mesh.get_name()[:26],o.x,o.y,o.z,e.x,e.y,e.z))
