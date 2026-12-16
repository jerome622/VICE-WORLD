import unreal,sys
# GROUPE = prefixes a masquer (ecrit dans _outils/bisect.txt, vide = tout reafficher)
txt=open('C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/_outils/bisect.txt',encoding='utf-8').read().strip()
pre=[p for p in txt.split('|') if p]
n=0
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    h=any(l.startswith(p) for p in pre)
    if isinstance(a,(unreal.StaticMeshActor,unreal.Actor)) and not isinstance(a,(unreal.CameraActor,unreal.PlayerStart,unreal.TargetPoint,unreal.Landscape)):
        try:
            if a.is_temporarily_hidden_in_editor()!=h: pass
            a.modify(); a.set_actor_hidden_in_game(h); n+=h
        except Exception as e: pass
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
print('LQM hidden',n,pre)
