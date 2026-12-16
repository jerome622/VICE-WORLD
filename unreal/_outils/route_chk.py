import unreal,math
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
w=unreal.EditorLevelLibrary.get_editor_world()
def tr(a,b):
    r=unreal.SystemLibrary.line_trace_single(w,a,b,unreal.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],unreal.DrawDebugTrace.NONE,True)
    return r
out=[]
S=(9930,-2090); D=(-95,8244)
n=100
for i in range(n+1):
    t=i/n; x=S[0]+(D[0]-S[0])*t; y=S[1]+(D[1]-S[1])*t
    r=tr(unreal.Vector(x,y,100),unreal.Vector(x+(D[0]-S[0])/n,y+(D[1]-S[1])/n,100))
    g=tr(unreal.Vector(x,y,5000),unreal.Vector(x,y,-500))
    out.append("%d %.0f,%.0f wall=%s ground=%s"%(i,x,y,(r.get_editor_property('hit_actor_name') if hasattr(r,'get_editor_property') and r else None),(round(g.get_editor_property('impact_point').z), str(g.get_editor_property('hit_object_handle'))[:60]) if g else None))
open('C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/_outils/route_chk.txt','w').write("\n".join(out))
unreal.log("LQM rc %d"%len(out))
