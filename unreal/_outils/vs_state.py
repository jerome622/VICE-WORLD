import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    if l=='Ville_Sol' or l.startswith('Voirie'):
        sm=a.static_mesh_component.static_mesh
        print('LQM',l[:8],[ (i,sm.get_material(i).get_path_name() if sm.get_material(i) else None) for i in range(sm.get_num_sections(0))])
