import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    if a.get_actor_label()=='Plage_Reel':
        a.modify(); a.set_actor_hidden_in_game(True); a.set_actor_enable_collision(False); unreal.log('LQM Plage_Reel masque')
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
