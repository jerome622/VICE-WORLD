import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
st=EAL.load_asset('/Game/Materials/M_LQ_Stylise')
def cfg(n,tile,ns,sat,tint,rs):
    m=EAL.load_asset('/Game/Materials/'+n); m.set_editor_property('parent',st)
    for k,v in (('WorldAligned',1.0),('WorldTileCm',tile),('NormalStrength',ns),('Saturation',sat),('RoughnessScale',rs),('Tiling',1.0),('RoughNoise',0.0),('RoughnessOffset',0.0)):
        L.set_material_instance_scalar_parameter_value(m,k,v)
    L.set_material_instance_vector_parameter_value(m,'Tint',unreal.LinearColor(*tint,1)); L.update_material_instance(m); EAL.save_loaded_asset(m)
cfg('MI_Paves',87.0,0.9,0.08,(0.74,0.74,0.73),0.7)           # pave/dalle esplanade : gris clair neutre
cfg('MI_Sable',900.0,0.35,0.55,(0.93,0.90,0.83),0.95)        # sable : grand motif, peu de relief -> plus de quadrillage
unreal.log('LQM sol ok')
