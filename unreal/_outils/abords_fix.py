import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools()
p='/Game/Materials/M_Invisible'
if EAL.does_asset_exist(p): inv=EAL.load_asset(p)
else:
    inv=AT.create_asset('M_Invisible','/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
    inv.set_editor_property('blend_mode',unreal.BlendMode.BLEND_MASKED)
    c=L.create_material_expression(inv,unreal.MaterialExpressionConstant,-300,0); c.set_editor_property('r',0.0)
    L.connect_material_property(c,'',unreal.MaterialProperty.MP_OPACITY_MASK); L.recompile_material(inv); EAL.save_loaded_asset(inv)
pierre=EAL.load_asset('/Game/Materials/MI_Naus_Pierre_Stylise'); sable=EAL.load_asset('/Game/Materials/MI_Sable')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Abords'):
        sm=a.get_component_by_class(unreal.StaticMeshComponent).static_mesh
        for i in (1,2,13,14,15,19,20): sm.set_material(i,pierre)
        sm.set_material(0,sable); sm.set_material(54,inv)
        EAL.save_loaded_asset(sm); unreal.log('LQM abords mesh '+sm.get_path_name())
unreal.log('LQM abords ok')
