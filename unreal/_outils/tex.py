import unreal
L=unreal.MaterialEditingLibrary
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label().startswith('Abords'):
        sm=a.static_mesh_component.static_mesh
        for i in range(sm.get_num_sections(0)):
            m=sm.get_material(i)
            try: t=[x.get_name() for x in L.get_used_textures(m)]
            except Exception as e: t=['?']
            print('LQM',i,m.get_name(),t)
