import unreal,math
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
Yw=1.195; O=(math.sin(Yw),math.cos(Yw)); R=(math.cos(Yw),-math.sin(Yw)); D=(27.70,-20.15)
for a in eas.get_all_level_actors():
    if not a.get_actor_label().startswith('Abords'): continue
    sm=a.get_component_by_class(unreal.StaticMeshComponent).static_mesh
    for i in range(sm.get_num_sections(0)):
        v,t,nn,uv,tg=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(sm,0,i)
        hit=[]
        for k in range(0,len(t),3):
            p=[v[t[k+j]] for j in range(3)]
            cx=sum(q.x for q in p)/3; cy=sum(q.y for q in p)/3; cz=sum(q.z for q in p)/3
            dx,dy=cx-D[0],cy-D[1]; s=dx*O[0]+dy*O[1]; u=dx*R[0]+dy*R[1]
            if 25<s<80 and -60<u<60:
                hit.append((cz,s,u))
        if hit:
            zs=[h[0] for h in hit]; unreal.log('LQM sec%d n=%d z[%.2f,%.2f] s[%.0f,%.0f] u[%.0f,%.0f]'%(i,len(hit),min(zs),max(zs),min(h[1] for h in hit),max(h[1] for h in hit),min(h[2] for h in hit),max(h[2] for h in hit)))
