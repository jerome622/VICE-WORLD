import unreal
EAL=unreal.EditorAssetLibrary
sm=EAL.load_asset('/Game/SecteurTemoin/SM_Nausicaa')
for i,s in enumerate(sm.static_materials):
    mi=s.material_interface
    unreal.log("LQM slot %d %s -> %s"%(i,s.material_slot_name,mi.get_name() if mi else None))
