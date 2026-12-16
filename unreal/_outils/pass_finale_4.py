# Re-lie le mesh de Tripo_Nausicaa et force la sauvegarde du niveau (le changement de mesh seul ne marque pas la map comme modifiee).
import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); n=[a for a in eas.get_all_level_actors() if a.get_actor_label()=='Tripo_Nausicaa'][0]
n.modify(); n.static_mesh_component.modify(); n.static_mesh_component.set_static_mesh(unreal.EditorAssetLibrary.load_asset('/Game/Meshes/Tripo/SM_Nausicaa_Tripo'))
unreal.log_warning('LQM save level %s'%unreal.EditorLevelLibrary.save_current_level())
