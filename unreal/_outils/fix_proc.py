import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
for nm in ['MI_B_R0','MI_B_R1','MI_B_R2','MI_B_R3','MI_B_R4','MI_B_RT']:
    mi=EAL.load_asset('/Game/Materials/'+nm)
    L.set_material_instance_scalar_parameter_value(mi,'NormalStrength',0.0)  # le bati n'a pas d'UV/tangentes : normale plate sinon noir
    L.update_material_instance(mi); EAL.save_loaded_asset(mi)
unreal.log('LQM fix_proc ok')
