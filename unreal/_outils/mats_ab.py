import unreal
L=unreal.MaterialEditingLibrary
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Abords'):
        c=a.get_component_by_class(unreal.StaticMeshComponent)
        for i,m in enumerate(c.get_materials()):
            if isinstance(m,unreal.MaterialInstanceConstant): continue
            s=''
            try:
                n=L.get_material_property_input_node(m,unreal.MaterialProperty.MP_BASE_COLOR)
                s=(n.get_editor_property('texture').get_name() if isinstance(n,unreal.MaterialExpressionTextureSample) else str(n.get_editor_property('default_value')))
            except Exception as e: s='err '+str(e)[:50]
            unreal.log('LQM s%d %s'%(i,s))
