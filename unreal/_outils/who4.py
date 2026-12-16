import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    o,e=a.get_actor_bounds(False)
    if o.x-e.x<-6500 and o.x+e.x>-9500 and o.y-e.y<-5500 and o.y+e.y>-8500:
        comps=a.get_components_by_class(unreal.StaticMeshComponent)
        mats=set()
        for c in comps:
            for i in range(c.get_num_materials()):
                m=c.get_material(i); mats.add(m.get_name() if m else 'None')
        print('LQM',a.get_actor_label(),round(o.x),round(o.y),round(o.z),'ext',round(e.x),round(e.y),round(e.z),sorted(mats)[:6])
