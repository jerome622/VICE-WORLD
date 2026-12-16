import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
for nm,t in (('MI_Paves',(0.76,0.76,0.75)),('MI_Sable',(0.86,0.84,0.80))):
    q=EAL.load_asset('/Game/Materials/'+nm); L.set_material_instance_scalar_parameter_value(q,'Saturation',0.10 if nm=='MI_Paves' else 0.45)
    L.set_material_instance_vector_parameter_value(q,'Tint',unreal.LinearColor(*t,1)); L.update_material_instance(q); EAL.save_loaded_asset(q)
unreal.log('LQM paves ok')
