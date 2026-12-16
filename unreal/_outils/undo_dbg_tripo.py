# retire les surcharges de diagnostic (M_Dbg_*) du niveau et supprime ces materiaux
import unreal
EAL=unreal.EditorAssetLibrary
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mt={'Tripo_Chalutier_0':'SM_Chalutier_Boulogne','Tripo_Beffroi':'SM_Beffroi'}
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l in mt: a.static_mesh_component.set_material(0,EAL.load_asset('/Game/Meshes/Tripo/M_Tripo_'+mt[l][3:]))
for n in ('M_Dbg_Rouge','M_Dbg_Emissif'): EAL.delete_asset('/Game/Meshes/Tripo/'+n)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True); unreal.log_warning('LQM undo dbg ok')
