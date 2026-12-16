import unreal,time
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
ms=[EAL.load_asset('/Game/Materials/'+n) for n in ('M_LQ_Stylise','M_LQ_Procedural','M_LQ_Facade','M_Carrosserie','M_LQ_Surface')]
for m in ms: L.recompile_material(m)
time.sleep(90)
for m in ms:
    s=L.get_statistics(m); unreal.log('LQM STAT %s ps=%d samplers=%d'%(m.get_name(),s.num_pixel_shader_instructions,s.num_samplers))
