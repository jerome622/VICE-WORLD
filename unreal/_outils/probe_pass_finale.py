import unreal,math
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
E0=(2770,-2015)
for a in eas.get_all_level_actors():
    l=a.get_actor_label(); b=a.get_actor_bounds(False)
    if l.startswith(('Naus','Mobilier','PCG','Decor')) and math.hypot(b[0].x-E0[0],b[0].y-E0[1])<6000:
        sm=a.get_component_by_class(unreal.StaticMeshComponent); n=sm.static_mesh.get_name() if sm and sm.static_mesh else '-'
        unreal.log_warning('LQM near %s mesh=%s c=(%.0f,%.0f,%.0f) ext=(%.0f,%.0f,%.0f)'%(l,n,b[0].x,b[0].y,b[0].z,b[1].x,b[1].y,b[1].z))
for n in ('Monu_Remparts',):
    for a in eas.get_all_level_actors():
        if a.get_actor_label()==n:
            sm=a.static_mesh_component.static_mesh; unreal.log_warning('LQM %s slots=%s'%(n,[(str(s.material_slot_name),s.material_interface.get_name() if s.material_interface else None) for s in sm.static_materials]))
