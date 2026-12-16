import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if n.startswith('Abords'):
        c=a.get_component_by_class(unreal.StaticMeshComponent); sm=c.static_mesh
        unreal.log('LQM actor %s loc=%s scale=%s mesh=%s'%(n,a.get_actor_location(),a.get_actor_scale3d(),sm.get_path_name()))
        for i in range(sm.get_num_sections(0)):
            v,t,nn,uv,tg=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(sm,0,i)
            if not v: continue
            xs=[p.x for p in v]; ys=[p.y for p in v]; zs=[p.z for p in v]
            mat=c.get_material(i); 
            unreal.log('LQM sec%d %s nv=%d x[%.0f,%.0f] y[%.0f,%.0f] z[%.0f,%.0f]'%(i,mat.get_name() if mat else None,len(v),min(xs),max(xs),min(ys),max(ys),min(zs),max(zs)))
