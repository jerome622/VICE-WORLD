import unreal
EAL=unreal.EditorAssetLibrary
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label()=='Ville_Sol':
        sm=a.static_mesh_component.static_mesh
        for i,n in ((0,'MI_Beton_Trottoir'),(4,'MI_Beton_Trottoir')): sm.set_material(i,EAL.load_asset('/Game/Materials/'+n))
        EAL.save_loaded_asset(sm); print('LQM vs restored',[sm.get_material(i).get_name() for i in range(5)])
