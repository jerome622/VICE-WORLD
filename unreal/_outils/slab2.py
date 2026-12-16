import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if not n.startswith(('Abords','Voirie','Ville_Sol')): continue
    c=a.get_component_by_class(unreal.StaticMeshComponent); sm=c.static_mesh
    for i in range(sm.get_num_sections(0)):
        v,t,nn,uv,tg=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(sm,0,i)
        hit=[]
        for k in range(0,len(t),3):
            p=[v[t[k+j]] for j in range(3)]
            cx=sum(q.x for q in p)/3; cy=sum(q.y for q in p)/3; cz=sum(q.z for q in p)/3
            if 12<cx<45 and -112<cy<-92: hit.append((cx,cy,cz))
        if hit:
            zs=[h[2] for h in hit]; unreal.log('LQM %s sec%d n=%d z[%.2f,%.2f] x[%.0f,%.0f] y[%.0f,%.0f]'%(n[:6],i,len(hit),min(zs),max(zs),min(h[0] for h in hit),max(h[0] for h in hit),min(h[1] for h in hit),max(h[1] for h in hit)))
