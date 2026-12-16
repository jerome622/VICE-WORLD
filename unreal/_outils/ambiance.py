import unreal
EAL=unreal.EditorAssetLibrary
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
keep={'Soleil_Controle','Ciel_Controle','Ambiance_Controle'}
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if n in('LQ_Nuages','LQ_Brume','LQ_Grading','LQ_Fill'): eas.destroy_actor(a)
    elif n=='Soleil_Controle':
        a.set_actor_rotation(unreal.Rotator(0,-28,-165),False)
        c=a.get_component_by_class(unreal.DirectionalLightComponent)
        c.set_editor_property('intensity',6.0)
        c.set_editor_property('light_color',unreal.Color(255,185,110,255))
        c.set_editor_property('light_source_angle',2.2)
        c.set_editor_property('atmosphere_sun_light',True)
    elif n=='Ambiance_Controle':
        c=a.get_component_by_class(unreal.SkyLightComponent)
        c.set_editor_property('intensity',4.6)
        c.set_editor_property('real_time_capture',True); c.set_editor_property('lower_hemisphere_is_black',False); c.set_editor_property('lower_hemisphere_color',unreal.LinearColor(0.35,0.3,0.25,1))
# lumiere d'appoint sans ombre : eclaire les faces a l'ombre (sinon bleu marine)
# un seul DirectionalLight : on liste, on garde Soleil_Controle (Movable + Atmosphere Sun Light), on supprime le reste
dls=[a_ for a_ in eas.get_all_level_actors() if a_.get_component_by_class(unreal.DirectionalLightComponent)]
unreal.log('LQM directional avant: %s'%[a_.get_actor_label() for a_ in dls])
for a_ in dls:
    if a_.get_actor_label()!='Soleil_Controle': eas.destroy_actor(a_)
    else:
        dc_=a_.get_component_by_class(unreal.DirectionalLightComponent); dc_.set_mobility(unreal.ComponentMobility.MOVABLE); dc_.set_editor_property('atmosphere_sun_light',True)
unreal.log('LQM directional apres: %d'%len([a_ for a_ in eas.get_all_level_actors() if a_.get_component_by_class(unreal.DirectionalLightComponent)]))
# perspective atmospherique : trop forte a l'echelle du jeu, elle teintait les facades a 50-100 m en cyan
for a_ in eas.get_all_level_actors():
    sa=a_.get_component_by_class(unreal.SkyAtmosphereComponent)
    if sa:
        for k_,v_ in (('aerial_pespective_view_distance_scale',0.15),('aerial_perspective_view_distance_scale',0.15),('aerial_perspective_start_depth',0.3)):
            try: sa.set_editor_property(k_,v_); unreal.log('LQM atm ok '+k_)
            except Exception: pass
        unreal.log('LQM skyatm %s'%a_.get_actor_label())
# nuages volumétriques
vc=eas.spawn_actor_from_class(unreal.VolumetricCloud,unreal.Vector(0,0,0)); vc.set_actor_label('LQ_Nuages')
m=EAL.load_asset('/Engine/EngineSky/VolumetricClouds/m_SimpleVolumetricCloud_Inst')
cc=vc.get_component_by_class(unreal.VolumetricCloudComponent)
if m: cc.set_editor_property('material',m)
# brume dorée
fg=eas.spawn_actor_from_class(unreal.ExponentialHeightFog,unreal.Vector(0,0,0)); fg.set_actor_label('LQ_Brume')
f=fg.get_component_by_class(unreal.ExponentialHeightFogComponent)
f.set_editor_property('fog_density',0.006); f.set_editor_property('fog_height_falloff',0.25); f.set_editor_property('start_distance',15000.0); f.set_editor_property('fog_max_opacity',0.55)
f.set_editor_property('fog_inscattering_luminance',unreal.LinearColor(0.35,0.5,0.75,1))
f.set_editor_property('directional_inscattering_luminance',unreal.LinearColor(1.0,0.62,0.3,1)); f.set_editor_property('directional_inscattering_exponent',6.0)
# grading chaud
pp=eas.spawn_actor_from_class(unreal.PostProcessVolume,unreal.Vector(0,0,0)); pp.set_actor_label('LQ_Grading')
pp.set_editor_property('unbound',True)
s=pp.get_editor_property('settings')
s.set_editor_property('override_color_saturation',True); s.set_editor_property('color_saturation',unreal.Vector4(1.15,1.12,1.08,1))
s.set_editor_property('override_color_gain',True); s.set_editor_property('color_gain',unreal.Vector4(1.06,1.0,0.9,1))
s.set_editor_property('override_color_contrast',True); s.set_editor_property('color_contrast',unreal.Vector4(1.06,1.06,1.06,1))
s.set_editor_property('override_color_offset',True); s.set_editor_property('color_offset',unreal.Vector4(0.016,0.013,0.01,0))
s.set_editor_property('override_ambient_occlusion_intensity',True); s.set_editor_property('ambient_occlusion_intensity',0.45)
s.set_editor_property('override_bloom_intensity',True); s.set_editor_property('bloom_intensity',0.5)
s.set_editor_property('override_vignette_intensity',True); s.set_editor_property('vignette_intensity',0.25)
s.set_editor_property('override_white_temp',True); s.set_editor_property('white_temp',8000)
s.set_editor_property('override_auto_exposure_bias',True); s.set_editor_property('auto_exposure_bias',0.3)
pp.set_editor_property('settings',s)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM ambiance ok cloudmat=%s"%bool(m))
