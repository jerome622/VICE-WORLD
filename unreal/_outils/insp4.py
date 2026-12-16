import unreal
L=unreal.MaterialEditingLibrary
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    c=a.get_component_by_class(unreal.StaticMeshComponent)
    if not c or not c.static_mesh or 'Acces' not in c.static_mesh.get_name(): continue
    for i in range(len(c.static_mesh.static_materials)):
        m=c.get_material(i)
        if not isinstance(m,unreal.Material): continue
        e=L.get_material_property_input_node(m,unreal.MaterialProperty.MP_BASE_COLOR)
        d=type(e).__name__ if e else 'None'
        try:
            v=e.get_editor_property('default_value'); d+=' rgb=%.2f,%.2f,%.2f'%(v.r,v.g,v.b)
        except Exception: pass
        unreal.log('LQM A %d %s %s'%(i,m.get_name(),d))
