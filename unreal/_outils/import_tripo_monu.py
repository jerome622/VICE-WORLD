# Importe les 4 GLB Tripo sous les noms SM_* (Nanite + collision complexe) et logue leurs bornes (cm) pour le calage.
# Usage : UnrealEditor-Cmd.exe LesQuais.uproject -ExecutePythonScript=<abs>/import_tripo_monu.py -unattended -nullrhi -stdout
import unreal,os
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
NOMS={'Basilique_NotreDame_Boulogne':'SM_Basilique_NotreDame','Beffroi_Boulogne':'SM_Beffroi','Chateau_Musee_Boulogne':'SM_Chateau_Musee','Chalutier_Boulogne':'SM_Chalutier_Boulogne'}
DST='/Game/Meshes/Tripo/'; EAL=unreal.EditorAssetLibrary; mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
pr=unreal.ImportAssetParameters(); pr.is_automated=True
for src,nom in NOMS.items():
    if EAL.does_asset_exist(DST+nom): EAL.delete_asset(DST+nom)
    res=mgr.import_asset(DST,unreal.InterchangeManager.create_source_data(os.path.join(ROOT,'Imports_Tripo',src+'.fbx')),pr)
    sm=[a for a in res if isinstance(a,unreal.StaticMesh)]
    if not sm: unreal.log_error('LQM tripo ECHEC import %s'%src); continue
    sm=sm[0]
    ns=sm.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',True); sm.set_editor_property('nanite_settings',ns)
    sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    EAL.save_loaded_asset(sm); EAL.rename_asset(sm.get_path_name().split('.')[0],DST+nom)
    m=EAL.load_asset(DST+nom); b=m.get_bounds()
    unreal.log('LQM tripo %s bornes origin=%s ext=%s mats=%d'%(nom,b.origin,b.box_extent,len(m.static_materials)))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
