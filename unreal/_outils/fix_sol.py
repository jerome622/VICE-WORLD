import unreal
EAL=unreal.EditorAssetLibrary
sm=[a for a in (EAL.load_asset(p) for p in EAL.list_assets('/Game/VilleSol',recursive=True,include_folder=False)) if isinstance(a,unreal.StaticMesh)][0]
for i,s in enumerate(sm.static_materials):
    if str(s.material_slot_name)=='sol': sm.set_material(i,EAL.load_asset('/Game/Materials/MI_Dalles'))
EAL.save_loaded_asset(sm); unreal.log('LQM fix_sol ok')
