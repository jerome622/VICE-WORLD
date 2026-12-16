import unreal
EAL=unreal.EditorAssetLibrary
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    if l.startswith('Abords'):
        sm=a.static_mesh_component.static_mesh
        n=sm.get_num_sections(0)
        for i in range(n):
            sm.set_editor_property("allow_cpu_access",True)
            V,T,N,U,C=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(sm,0,i)
            nt=len(T)//3; vert=0; area=0.0; vz=0.0
            for k in range(nt):
                p=[V[T[3*k+j]] for j in range(3)]
                ux,uy,uz=p[1].x-p[0].x,p[1].y-p[0].y,p[1].z-p[0].z
                vx,vy,vz_=p[2].x-p[0].x,p[2].y-p[0].y,p[2].z-p[0].z
                cx,cy,cz=uy*vz_-uz*vy,uz*vx-ux*vz_,ux*vy-uy*vx
                m=(cx*cx+cy*cy+cz*cz)**.5
                if m<1e-6: continue
                area+=m/2
                if abs(cz)/m<0.5: vert+=1; vz+=m/2
            zs=[v.z for v in V] or [0]
            print('LQM',l[:8],i,sm.get_material(i).get_name() if sm.get_material(i) else None,'tris',nt,'vert',vert,'vertarea',round(vz,1),'z',round(min(zs)),round(max(zs)))
