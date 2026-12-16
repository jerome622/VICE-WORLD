import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
w=unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).get_editor_world()
unreal.log('LQM niveaux=%s'%[str(l) for l in unreal.EditorLevelUtils.get_levels(w)] if hasattr(unreal.EditorLevelUtils,'get_levels') else 'n/a')
n=0
for a in unreal.get_editor_subsystem(unreal.EditorActorSubsystem).get_all_level_actors():
    cs=a.get_components_by_class(unreal.DirectionalLightComponent)
    if cs: n+=1; unreal.log('LQM DL %s cls=%s mob=%s atm=%s'%(a.get_actor_label(),a.get_class().get_name(),cs[0].get_editor_property('mobility'),cs[0].get_editor_property('atmosphere_sun_light')))
unreal.log('LQM DL total=%d'%n)
for p in ['/Game/Pieton/BP_CoursierPieton','/Game/Pieton/BP_ModePieton']:
    bp=unreal.EditorAssetLibrary.load_asset(p); unreal.log('LQM BP %s %s'%(p,bp.get_class().get_name()))
