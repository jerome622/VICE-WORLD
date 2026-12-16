import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
for n,c in (('MI_Beton_Trottoir',(0.60,0.58,0.54)),('MI_Naus_Pierre_Stylise',(0.66,0.64,0.60))):
    m=EAL.load_asset('/Game/Materials/'+n); L.set_material_instance_vector_parameter_value(m,'Tint',unreal.LinearColor(*c,1)); L.update_material_instance(m); EAL.save_loaded_asset(m)
unreal.log('LQM tint ok')
