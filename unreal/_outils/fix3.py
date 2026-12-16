import unreal
EAL=unreal.EditorAssetLibrary; L=unreal.MaterialEditingLibrary
inv=EAL.load_asset('/Game/Materials/M_Invisible')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Abords'):
        sm=a.get_component_by_class(unreal.StaticMeshComponent).static_mesh; sm.set_material(19,inv); EAL.save_loaded_asset(sm)
m=EAL.load_asset('/Game/Materials/MI_Sable'); L.set_material_instance_vector_parameter_value(m,'Tint',unreal.LinearColor(1.15,1.08,0.95,1)); L.update_material_instance(m); EAL.save_loaded_asset(m)
unreal.log('LQM fix3 ok')
