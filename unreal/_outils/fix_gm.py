import unreal
w=unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
ws=unreal.EditorLevelLibrary.get_editor_world().get_world_settings()
unreal.log("GM_AVANT %s"%ws.get_editor_property('default_game_mode'))
ws.set_editor_property('default_game_mode',unreal.load_class(None,'/Script/LesQuais.LQGameMode'))
unreal.log("GM_APRES %s"%ws.get_editor_property('default_game_mode'))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
