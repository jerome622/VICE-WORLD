import unreal
P='C:/Users/Utilisateur/AppData/Local/Temp/axis_test.glb'
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
sd=unreal.InterchangeManager.create_source_data(P)
pr=unreal.ImportAssetParameters(); pr.is_automated=True
r=mgr.import_asset('/Game/Test/',sd,pr)
for a in r:
    if isinstance(a,unreal.StaticMesh):
        b=a.get_bounds(); unreal.log("LQM AX origin=%s ext=%s"%(b.origin,b.box_extent))
