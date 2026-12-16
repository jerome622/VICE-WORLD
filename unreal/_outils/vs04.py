import unreal
EAL=unreal.EditorAssetLibrary
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label()=='Ville_Sol':
        sm=a.static_mesh_component.static_mesh; inv=EAL.load_asset('/Game/Materials/M_Invisible')
        for i in (0,4): sm.set_material(i,inv)
        EAL.save_loaded_asset(sm); print('LQM vs 0,4 hidden',[sm.get_material(i).get_name() for i in range(5)])
