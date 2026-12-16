# Importe tout .fbx/.glb de Imports_Tripo/ vers /Game/Meshes/Tripo/ (Nanite + collisions, materiaux PBR d'origine ou MI du projet).
# Usage : UnrealEditor-Cmd.exe LesQuais.uproject -ExecutePythonScript=<abs>/import_tripo_ue5.py -unattended -nullrhi -stdout
# Option : variable d'environnement TRIPO_MAT=MI_Naus_Pierre_Stylise pour forcer un de nos materiaux semi-realistes ; vide = textures d'origine.
import unreal,glob,os
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
SRC=os.path.join(ROOT,'Imports_Tripo'); DST='/Game/Meshes/Tripo/'
EAL=unreal.EditorAssetLibrary; mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
mat=os.environ.get('TRIPO_MAT','').strip(); forced=EAL.load_asset('/Game/Materials/'+mat) if mat else None
if mat and not forced: unreal.log_warning('LQM materiau %s introuvable, textures d origine gardees'%mat)
pr=unreal.ImportAssetParameters(); pr.is_automated=True; n=0
for f in sorted(glob.glob(SRC+'/*.fbx')+glob.glob(SRC+'/*.glb')):
    res=mgr.import_asset(DST,unreal.InterchangeManager.create_source_data(f),pr)
    for sm in [a for a in res if isinstance(a,unreal.StaticMesh)]:
        ns=sm.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',True); sm.set_editor_property('nanite_settings',ns)
        sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
        if forced:
            for i in range(len(sm.static_materials)): sm.set_material(i,forced)
        EAL.save_loaded_asset(sm); n+=1; unreal.log('LQM tripo %s'%sm.get_name())
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM tripo importes %d'%n)
