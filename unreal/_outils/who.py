import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    o,e=a.get_actor_bounds(False)
    if abs(o.x+7900)<e.x and abs(o.y+8130)<e.y:
        print('LQM',a.get_actor_label(),a.get_class().get_name(),round(o.x),round(o.y),round(o.z),'ext',round(e.x),round(e.y),round(e.z))
