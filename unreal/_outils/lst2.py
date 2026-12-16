import unreal
EAL=unreal.EditorAssetLibrary
sm=EAL.load_asset('/Game/Decor/SM_Abords') if EAL.does_asset_exist('/Game/Decor/SM_Abords') else None
if not sm:
    for p in EAL.list_assets('/Game',recursive=True,include_folder=False):
        if p.split('.')[0].endswith('SM_Abords'): sm=EAL.load_asset(p); unreal.log('LQM path '+p)
for i,s in enumerate(sm.static_materials):
    m=s.material_interface; n=str(s.material_slot_name)
    unreal.log('LQM SLOT %d %s %s'%(i,n,m.get_path_name() if m else None))
