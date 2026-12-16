import unreal,math
w=unreal.EditorLevelLibrary.get_editor_world()
st=unreal.Vector(-8858,-6603,832)
seen={}
for deg in range(0,360,15):
    for dz in (-60,0):
        r=math.radians(deg); en=unreal.Vector(st.x+3000*math.cos(r),st.y+3000*math.sin(r),st.z+dz*0.3)
        h=unreal.SystemLibrary.line_trace_single(w,st,en,unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],unreal.DrawDebugTrace.NONE,True)
        if h:
            t=h.to_tuple()
            print('LQM',deg,dz,round(t[3]),[str(x).split('.')[-1][:50] for x in t[9:13]])
