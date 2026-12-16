import unreal
EAL=unreal.EditorAssetLibrary
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label().startswith('Abords'):
        sm=a.static_mesh_component.static_mesh
        for i,n in ((35,'M_Abords_36'),(36,'M_Abords_37'),(37,'M_Abords_38')):
            m=EAL.load_asset('/Game/SecteurTemoin/'+n)
            if m: sm.set_material(i,m)
        EAL.save_loaded_asset(sm); print('LQM restored',[sm.get_material(i).get_name() for i in (35,36,37)])
