import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
W=unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).get_editor_world()
for (X,Y) in ((41471,41400),(41000,40000),(0,0),(6026,-730)):
    hits=unreal.SystemLibrary.line_trace_multi(W,unreal.Vector(X,Y,8000),unreal.Vector(X,Y,-3000),unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],unreal.DrawDebugTrace.NONE,True)
    hits=hits[1] if isinstance(hits,tuple) else hits
    for h in hits:
        d=h.to_tuple(); a=[v for v in d if isinstance(v,unreal.Actor)]; vs=[v for v in d if isinstance(v,unreal.Vector)]
        unreal.log('LQM hit %s %s z=%.0f'%((X,Y),a[0].get_actor_label() if a else None,vs[1].z))
