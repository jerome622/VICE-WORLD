import unreal
L=unreal.MaterialEditingLibrary
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if isinstance(a,unreal.Landscape):
        m=a.get_editor_property('landscape_material'); unreal.log('LQM LS mat=%s'%(m.get_path_name() if m else None))
        if m:
            try: unreal.log('LQM LS tex=%s'%[t.get_name() for t in L.get_used_textures(m)])
            except Exception as e: unreal.log('LQM LS err %s'%e)
            try:
                for ex in L.get_material_property_input_node(m,unreal.MaterialProperty.MP_BASE_COLOR) and [L.get_material_property_input_node(m,unreal.MaterialProperty.MP_BASE_COLOR)]: unreal.log('LQM LS base node %s'%type(ex).__name__)
            except Exception as e: unreal.log('LQM LS err2 %s'%e)
