import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); n=0
for a in eas.get_all_level_actors():
    k=a.get_component_by_class(unreal.SkyLightComponent)
    if k: k.set_editor_property('light_color',unreal.Color(255,250,246,255)); k.set_editor_property('lower_hemisphere_color',unreal.LinearColor(0.40,0.39,0.37,1))
    p=a.get_component_by_class(unreal.PostProcessComponent) if hasattr(unreal,'PostProcessComponent') else None
    if isinstance(a,unreal.PostProcessVolume):
        s=a.get_editor_property('settings'); s.set_editor_property('override_white_temp',True); s.set_editor_property('white_temp',5800.0); s.set_editor_property('color_offset',unreal.Vector4(0.004,0.003,0.003,0)); a.set_editor_property('settings',s)
    if a.get_actor_label().startswith('Marquages_'): a.set_actor_location(unreal.Vector(0,0,0),False,False); n+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM tune ok marquages=%d'%n)
