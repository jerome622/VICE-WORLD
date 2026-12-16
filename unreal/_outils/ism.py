import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    for c in a.get_components_by_class(unreal.InstancedStaticMeshComponent):
        n=c.get_instance_count(); m=c.static_mesh
        mx=0;mn=1e9
        for i in range(min(n,400)):
            s=c.get_instance_transform(i,True).scale3d; v=max(abs(s.x),abs(s.y),abs(s.z)); mx=max(mx,v); mn=min(mn,v)
        mat=c.get_material(0).get_name() if c.get_material(0) else None
        print('LQM',a.get_actor_label(),a.get_name(),c.get_name(),'mesh',m.get_name() if m else None,'mat',mat,'n',n,'scale',round(mn,2),round(mx,2))
