import unreal
EAL=unreal.EditorAssetLibrary
inv=EAL.load_asset('/Game/Materials/M_Invisible')
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label().startswith('Voirie'):
        sm=a.static_mesh_component.static_mesh
        sm.set_editor_property("allow_cpu_access",False)
        sm.set_material(2,inv); EAL.save_loaded_asset(sm); print('LQM voirie sec2 hidden')
