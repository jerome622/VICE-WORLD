import unreal
acts=unreal.EditorLevelLibrary.get_all_level_actors()
cams=sorted([a for a in acts if a.get_actor_label().startswith('Cam_Controle')],key=lambda a:a.get_actor_label())
for c in cams[:4]:
    print('LQM cam',c.get_actor_label(),c.get_actor_location(),c.get_actor_rotation().yaw)
c=[x for x in cams if x.get_actor_label().endswith('_2')] or cams[1:2]
c=c[0].get_actor_location()
cx,cy=c.x/100,c.y/100
for a in acts:
    l=a.get_actor_label()
    if not l.startswith('Ville_Sol'): continue
    sm=a.static_mesh_component.static_mesh
    sm.set_editor_property("allow_cpu_access",True)
    for i in range(sm.get_num_sections(0)):
        V,T,N,U,C=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(sm,0,i)
        s=0;h=0
        for k in range(len(T)//3):
            p=[V[T[3*k+j]] for j in range(3)]
            mx=(p[0].x+p[1].x+p[2].x)/3;my=(p[0].y+p[1].y+p[2].y)/3
            if abs(mx-cx*100)>5000 or abs(my-cy*100)>5000: continue
            ux,uy,uz=p[1].x-p[0].x,p[1].y-p[0].y,p[1].z-p[0].z
            vx,vy,vz=p[2].x-p[0].x,p[2].y-p[0].y,p[2].z-p[0].z
            a_=(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);m=sum(q*q for q in a_)**.5
            if m<1e-9: continue
            if abs(a_[2])/m<.5: s+=m/2; h=max(h,abs(uz),abs(vz))
        if s>0.5 or True: print('LQM near',l[:6],i,sm.get_material(i).get_name(),'vertarea',round(s,1),'hmax',round(h,2))
