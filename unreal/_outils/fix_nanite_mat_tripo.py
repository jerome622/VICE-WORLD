# M_Tripo_* : used_with_nanite (sinon materiau par defaut en jeu) + echantillonneur de rugosite en Color (texture sRGB ; Linear Color => echec de compilation).
import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
for p in EAL.list_assets('/Game/Meshes/Tripo/'):
    nm=p.split('.')[0]
    if nm.rsplit('/',1)[1].startswith('M_Tripo_'):
        m=EAL.load_asset(nm); m.set_editor_property('used_with_nanite',True)
        L.get_material_property_input_node(m,unreal.MaterialProperty.MP_ROUGHNESS).set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_COLOR)
        L.recompile_material(m); EAL.save_loaded_asset(m); unreal.log_warning('LQM mat ok %s'%nm)
