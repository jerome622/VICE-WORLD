import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
for p in ['/Game/Materials/M_LQ_Procedural']:
    m=EAL.load_asset(p); L.recompile_material(m)
    try: unreal.AssetCompilingManager.get().finish_all_compilation()
    except Exception as e: unreal.log('LQM nocompilemgr %s'%e)
    try: unreal.log('LQM stats %s'%L.get_statistics(m))
    except Exception as e: unreal.log('LQM nostats %s'%e)
    unreal.log('LQM compiled '+p)
