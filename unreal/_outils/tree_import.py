import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
def imp(fn,dest,name,normal=False):
    t=unreal.AssetImportTask(); t.filename=fn; t.destination_path=dest; t.destination_name=name; t.automated=True; t.save=True; t.replace_existing=True; AT.import_asset_tasks([t])
    tx=EAL.load_asset(dest+'/'+name)
    if normal: tx.set_editor_property('compression_settings',unreal.TextureCompressionSettings.TC_NORMALMAP); tx.set_editor_property('srgb',False)
    EAL.save_loaded_asset(tx); return tx
leaf=imp(ROOT+'LesQuais-PC/SourceAssets/Arbres/feuille_0.png','/Game/Arbres','T_feuille')
bark=imp(ROOT+'_outils/tex/in/ecorce.png','/Game/Textures','T_ecorce'); barkn=imp(ROOT+'_outils/tex/in/ecorce_n.png','/Game/Textures','T_ecorce_n',True)
# materiau feuille : masque, double face, feuillage translucide
p='/Game/Arbres/M_Feuille'
m=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset('M_Feuille','/Game/Arbres',unreal.Material,unreal.MaterialFactoryNew())
L.delete_all_material_expressions(m)
m.set_editor_property('blend_mode',unreal.BlendMode.BLEND_MASKED); m.set_editor_property('two_sided',True)
m.set_editor_property('shading_model',unreal.MaterialShadingModel.MSM_TWO_SIDED_FOLIAGE)
m.set_editor_property('used_with_instanced_static_meshes',True)
s=L.create_material_expression(m,unreal.MaterialExpressionTextureSample,-600,0); s.set_editor_property('texture',leaf)
tn=L.create_material_expression(m,unreal.MaterialExpressionVectorParameter,-600,250); tn.set_editor_property('parameter_name','Tint'); tn.set_editor_property('default_value',unreal.LinearColor(1,1,1,1))
mu=L.create_material_expression(m,unreal.MaterialExpressionMultiply,-300,0); L.connect_material_expressions(s,'RGB',mu,'A'); L.connect_material_expressions(tn,'',mu,'B')
L.connect_material_property(mu,'',MP.MP_BASE_COLOR)
L.connect_material_property(s,'A',MP.MP_OPACITY_MASK)
sc=L.create_material_expression(m,unreal.MaterialExpressionConstant3Vector,-300,300); sc.set_editor_property('constant',unreal.LinearColor(0.22,0.4,0.08,1))
L.connect_material_property(sc,'',MP.MP_SUBSURFACE_COLOR)
r=L.create_material_expression(m,unreal.MaterialExpressionConstant,-300,450); r.set_editor_property('r',0.6); L.connect_material_property(r,'',MP.MP_ROUGHNESS)
L.recompile_material(m); EAL.save_loaded_asset(m)
# materiau ecorce
master=EAL.load_asset('/Game/Materials/M_LQ_Surface')
pb='/Game/Arbres/MI_Ecorce'
mb=EAL.load_asset(pb) if EAL.does_asset_exist(pb) else AT.create_asset('MI_Ecorce','/Game/Arbres',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
mb.set_editor_property('parent',master)
L.set_material_instance_texture_parameter_value(mb,'Albedo',bark); L.set_material_instance_texture_parameter_value(mb,'Normal',barkn)
L.set_material_instance_scalar_parameter_value(mb,'TileCm',110); L.set_material_instance_scalar_parameter_value(mb,'Roughness',0.9); L.set_material_instance_scalar_parameter_value(mb,'NormalStrength',1.0)
L.set_material_instance_vector_parameter_value(mb,'Tint',unreal.LinearColor(0.9,0.85,0.8,1)); L.update_material_instance(mb); EAL.save_loaded_asset(mb)
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
for k in range(3):
    sd=unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/Arbres/Platane_%d.glb'%k)
    pr=unreal.ImportAssetParameters(); pr.is_automated=True
    res=mgr.import_asset('/Game/Arbres/',sd,pr)
    sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
    names=[str(x.material_slot_name) for x in sm.static_materials]
    for i,n in enumerate(names): sm.set_material(i,mb if n=='Bark' else m)
    sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_SIMPLE_AS_COMPLEX)
    EAL.save_loaded_asset(sm); b=sm.get_bounds()
    unreal.log("LQM arbre %d %s %s ext=%s"%(k,sm.get_name(),names,b.box_extent))
unreal.log("LQM arbres ok")
