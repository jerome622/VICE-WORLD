import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
m=EAL.load_asset('/Game/Materials/M_LQ_Procedural')
for nm in ['MI_B_R0','MI_B_R1','MI_B_R2','MI_B_R3','MI_B_R4','MI_B_RT']:
    mi=EAL.load_asset('/Game/Materials/'+nm); mi.set_editor_property('parent',m); L.update_material_instance(mi); EAL.save_loaded_asset(mi)
unreal.log('LQM apply ok')
