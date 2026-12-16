import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label().startswith('Cam_Controle'):
        c=a.get_component_by_class(unreal.CameraComponent)
        unreal.log('LQM CAM %s %s %s fov=%s'%(a.get_actor_label(),a.get_actor_location(),a.get_actor_rotation(),c.get_editor_property('field_of_view')))
    if a.get_actor_label()=='Naus_Neuf': unreal.log('LQM NN %s %s %s'%(a.get_actor_location(),a.get_actor_rotation(),a.get_actor_scale3d()))
