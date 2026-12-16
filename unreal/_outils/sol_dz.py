import unreal
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    p=a.get_actor_location()
    if l=='Ville_Sol' and abs(p.z)<1:
        a.set_actor_location(unreal.Vector(p.x,p.y,-12),False,False); print('LQM vs down')
    if l.startswith('Voirie') and abs(p.z-2)<0.5:
        a.set_actor_location(unreal.Vector(p.x,p.y,5),False,False); print('LQM voirie up')
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
print('LQM saved')
