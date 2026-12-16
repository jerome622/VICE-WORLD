import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    if l.startswith(('Plage_Reel','Plage_Pente','Decor_peche')):
        o,e=a.get_actor_bounds(False); sm=a.static_mesh_component.static_mesh
        unreal.log('LQM PR %s c=(%d,%d,%d) e=(%d,%d,%d) mesh=%s slots=%s'%(l,o.x,o.y,o.z,e.x,e.y,e.z,sm.get_path_name(),[str(s.material_slot_name) for s in sm.static_materials]))
