import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if isinstance(a,unreal.CameraActor):
        for c in a.get_components_by_class(unreal.StaticMeshComponent):
            c.set_editor_property('hidden_in_game',True); c.set_visibility(False); print('LQM cam mesh hidden',a.get_actor_label(),c.get_name())
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
