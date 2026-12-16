import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    if any(k in l for k in ('Ville_Sol','Voirie','Landscape','Plage','Mer','Abords')):
        o,e=a.get_actor_bounds(False)
        print('LQM',l,a.get_class().get_name(),'loc',a.get_actor_location(),'orig',o,'ext',e)
