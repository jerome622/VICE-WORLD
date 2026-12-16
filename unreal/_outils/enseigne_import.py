import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
def imp(fn,name):
    t=unreal.AssetImportTask(); t.filename=fn; t.destination_path='/Game/Enseigne'; t.destination_name=name; t.automated=True; t.save=True; t.replace_existing=True; AT.import_asset_tasks([t])
    x=EAL.load_asset('/Game/Enseigne/'+name); x.set_editor_property('filter',unreal.TextureFilter.TF_TRILINEAR); EAL.save_loaded_asset(x); return x
t1=imp(ROOT+'LesQuais-PC/SourceAssets/Enseigne/enseigne.png','T_enseigne'); t2=imp(ROOT+'LesQuais-PC/SourceAssets/Enseigne/boule.png','T_boule')
def mat(name,tex,rough):
    p='/Game/Enseigne/'+name
    m=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(name,'/Game/Enseigne',unreal.Material,unreal.MaterialFactoryNew())
    L.delete_all_material_expressions(m); m.set_editor_property('two_sided',True); m.set_editor_property('used_with_instanced_static_meshes',True)
    s=L.create_material_expression(m,unreal.MaterialExpressionTextureSample,-500,0); s.set_editor_property('texture',tex)
    L.connect_material_property(s,'RGB',MP.MP_BASE_COLOR)
    e=L.create_material_expression(m,unreal.MaterialExpressionMultiply,-250,200); k=L.create_material_expression(m,unreal.MaterialExpressionConstant,-450,300); k.set_editor_property('r',0.12)
    L.connect_material_expressions(s,'RGB',e,'A'); L.connect_material_expressions(k,'',e,'B'); L.connect_material_property(e,'',MP.MP_EMISSIVE_COLOR)
    r=L.create_material_expression(m,unreal.MaterialExpressionConstant,-250,400); r.set_editor_property('r',rough); L.connect_material_property(r,'',MP.MP_ROUGHNESS)
    L.recompile_material(m); EAL.save_loaded_asset(m)
mat('M_Enseigne',t1,0.45); mat('M_Boule',t2,0.3)
unreal.log("LQM enseigne ok")
