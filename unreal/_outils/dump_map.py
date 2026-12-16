import unreal
w=unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
out=[]
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_location();r=a.get_actor_rotation();s=a.get_actor_scale3d()
    o,e=a.get_actor_bounds(False)
    out.append(f"{a.get_class().get_name()}|{a.get_actor_label()}|loc={l.x:.0f},{l.y:.0f},{l.z:.0f}|rot={r.roll:.0f},{r.pitch:.0f},{r.yaw:.0f}|sc={s.x:.2f},{s.y:.2f},{s.z:.2f}|bo={o.x:.0f},{o.y:.0f},{o.z:.0f}|be={e.x:.0f},{e.y:.0f},{e.z:.0f}")
open('C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/_outils/map_dump.txt','w',encoding='utf-8').write("\n".join(out))
unreal.log("DUMP_OK %d"%len(out))
