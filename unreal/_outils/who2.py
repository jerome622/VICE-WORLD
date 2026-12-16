import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    if not (l.startswith('Bâti') or l.startswith('Plage_Reel')): continue
    sm=a.static_mesh_component.static_mesh; sm.set_editor_property("allow_cpu_access",True)
    for i in range(sm.get_num_sections(0)):
        V,T,N,U,C=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(sm,0,i)
        xs=[v.x for v in V];ys=[v.y for v in V];zs=[v.z for v in V]
        if not xs: continue
        # converti : essaye metres et cm
        for sc in (1,100):
            if min(xs)/sc>-95 and max(xs)/sc<-60 and min(ys)/sc>-100 and max(ys)/sc<-65:
                print('LQM',l[:6],i,sm.get_material(i).get_name(),'sc',sc,[round(q/sc,1) for q in (min(xs),max(xs),min(ys),max(ys),min(zs),max(zs))],len(T)//3)
