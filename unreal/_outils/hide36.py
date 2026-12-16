import unreal
EAL=unreal.EditorAssetLibrary
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label().startswith('Abords'):
        sm=a.static_mesh_component.static_mesh; [sm.set_material(i,EAL.load_asset('/Game/Materials/M_Invisible')) for i in (16,17)]; EAL.save_loaded_asset(sm); print('LQM 16-17 hidden')
