import unreal
P='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
def imp(src,dest):
    sd=unreal.InterchangeManager.create_source_data(P+src)
    pr=unreal.ImportAssetParameters(); pr.is_automated=True
    r=mgr.import_asset(dest,sd,pr)
    unreal.log("IMPORT %s -> %s"%(src,[str(x) for x in r]))
imp('boulogne-quais/public/models/citadine-jaune.glb','/Game/Vehicules/')
imp('boulogne-quais/public/models/coursier-jeu.glb','/Game/Perso/')
# collision complexe = simple sur le decor du secteur temoin
for n in ['SM_Abords','SM_Acces','SM_BatiProche','SM_Nausicaa','SM_Voirie']:
    m=unreal.EditorAssetLibrary.load_asset('/Game/SecteurTemoin/'+n)
    bs=m.get_editor_property('body_setup')
    bs.set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    unreal.EditorAssetLibrary.save_loaded_asset(m)
    unreal.log("COLL %s ok"%n)
for d in ['/Game/Vehicules','/Game/Perso']:
    unreal.EditorAssetLibrary.save_directory(d, only_if_is_dirty=False, recursive=True)
    for a in unreal.EditorAssetLibrary.list_assets(d):
        unreal.log("ASSET "+a)
