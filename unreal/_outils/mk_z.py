import unreal,math
exec(''.join(open('C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/_outils/place_cams.py',encoding='utf-8').readlines()[:23]))
log=lambda s:unreal.log('LQM '+s)
byl={}
for a in acts: byl.setdefault(a.get_actor_label().split('_')[0],[]).append(a)
ign2=[a for a in acts if a.get_actor_label().startswith(('Bati_Reel','Naus','Plage','PCG_','Mobilier','Bordures','Decor','Mer_','Cam_','Marquages'))]
res={}
for a in [x for x in acts if x.get_actor_label().startswith('Marquages_')][:6]:
    c=a.get_component_by_class(unreal.StaticMeshComponent); V=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(c.static_mesh,0,0)[0]
    for k in range(0,len(V),max(1,len(V)//4)):
        hits=unreal.SystemLibrary.line_trace_multi(W,unreal.Vector(V[k].x,V[k].y,V[k].z+3000),unreal.Vector(V[k].x,V[k].y,V[k].z-3000),unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,True,ign2,unreal.DrawDebugTrace.NONE,True)
        hits=hits[1] if isinstance(hits,tuple) else hits
        for h in (hits or []):
            d=h.to_tuple(); ac=[v for v in d if isinstance(v,unreal.Actor)]; vs=[v for v in d if isinstance(v,unreal.Vector)]
            log('V z=%.1f hit=%s z=%.1f'%(V[k].z+a.get_actor_location().z,ac[0].get_actor_label()[:14] if ac else '?',vs[1].z))
