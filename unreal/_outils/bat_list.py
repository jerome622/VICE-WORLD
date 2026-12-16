import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    if l.startswith('Bati_Reel') or l.startswith('Mer') or l.startswith('Digue') or l.startswith('Quai'):
        o,e=a.get_actor_bounds(False)
        unreal.log('LQM B %s c=(%d,%d,%d) e=(%d,%d,%d)'%(l,o.x/100,o.y/100,o.z/100,e.x/100,e.y/100,e.z/100))
