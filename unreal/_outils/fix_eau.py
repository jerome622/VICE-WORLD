import unreal
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
W=-215.0; nt=0; nb=0; nm=0
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if n.startswith('Mer_'):
        l=a.get_actor_location(); a.set_actor_location(unreal.Vector(l.x,l.y,W),False,False); nm+=1
    if n.startswith('Decor_') and ('peche' in n.lower() or 'bateau' in n.lower()):
        l=a.get_actor_location(); a.set_actor_location(unreal.Vector(l.x,l.y,l.z-100.0),False,False); nb+=1
    if n.startswith(('Bati_Reel','HV_Bati','Nausicaa','Mer_')):
        tg=list(a.get_editor_property('tags'))
        if unreal.Name('LQ_NoSafe') not in tg: tg.append(unreal.Name('LQ_NoSafe')); a.set_editor_property('tags',tg)
        nt+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM eau mer=%d bateaux=%d tags=%d'%(nm,nb,nt))
