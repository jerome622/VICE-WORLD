import unreal
cx,cy=-8858,-6603
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label()=='Actor1' or a.get_name().startswith('Actor_1'):
        print('LQM actor',a.get_actor_label(),a.get_name(),a.get_class().get_name(),a.get_actor_location())
        for c in a.get_components_by_class(unreal.InstancedStaticMeshComponent):
            n=c.get_instance_count(); m=c.static_mesh
            print('LQM comp',c.get_name(),'mesh',m.get_path_name() if m else None,'n',n)
            for i in range(n):
                t=c.get_instance_transform(i,True)
                p=t.translation
                if abs(p.x-cx)<1500 and abs(p.y-cy)<1500: print('LQM  inst',i,round(p.x),round(p.y),round(p.z),'scale',t.scale3d)
