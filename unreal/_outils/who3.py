import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    o,e=a.get_actor_bounds(False)
    if abs(o.x+8500)<e.x+1500 and abs(o.y+6600)<e.y+1500 and e.x<2500 and e.y<2500:
        print('LQM',a.get_actor_label(),a.get_class().get_name(),round(o.x),round(o.y),round(o.z),'ext',round(e.x),round(e.y),round(e.z))
