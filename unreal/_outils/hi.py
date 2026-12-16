import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    o,e=a.get_actor_bounds(False)
    if o.z+e.z>2400:
        unreal.log('LQM HI %s | %s c=(%d,%d,%d) e=(%d,%d,%d) hidden=%s'%(a.get_actor_label(),a.get_class().get_name(),o.x,o.y,o.z,e.x,e.y,e.z,a.is_hidden_ed()))
