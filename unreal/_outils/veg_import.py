import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
t=unreal.AssetImportTask(); t.filename=ROOT+'LesQuais-PC/SourceAssets/Arbres/herbe_card.png'; t.destination_path='/Game/Arbres'; t.destination_name='T_herbe_card'; t.automated=True; t.save=True; t.replace_existing=True; AT.import_asset_tasks([t])
tex=EAL.load_asset('/Game/Arbres/T_herbe_card')
p='/Game/Arbres/M_Herbe_Lame'
m=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset('M_Herbe_Lame','/Game/Arbres',unreal.Material,unreal.MaterialFactoryNew())
L.delete_all_material_expressions(m)
m.set_editor_property('blend_mode',unreal.BlendMode.BLEND_MASKED); m.set_editor_property('two_sided',True)
m.set_editor_property('shading_model',unreal.MaterialShadingModel.MSM_TWO_SIDED_FOLIAGE); m.set_editor_property('used_with_instanced_static_meshes',True)
s=L.create_material_expression(m,unreal.MaterialExpressionTextureSample,-500,0); s.set_editor_property('texture',tex)
L.connect_material_property(s,'RGB',MP.MP_BASE_COLOR); L.connect_material_property(s,'A',MP.MP_OPACITY_MASK)
sc=L.create_material_expression(m,unreal.MaterialExpressionConstant3Vector,-300,300); sc.set_editor_property('constant',unreal.LinearColor(0.2,0.35,0.07,1)); L.connect_material_property(sc,'',MP.MP_SUBSURFACE_COLOR)
r=L.create_material_expression(m,unreal.MaterialExpressionConstant,-300,450); r.set_editor_property('r',0.7); L.connect_material_property(r,'',MP.MP_ROUGHNESS)
L.recompile_material(m); EAL.save_loaded_asset(m)
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
leafm=EAL.load_asset('/Game/Arbres/M_Feuille')
for n,mat in (('Buisson_0',leafm),('Buisson_1',leafm),('Herbe_0',m)):
    pr=unreal.ImportAssetParameters(); pr.is_automated=True
    res=mgr.import_asset('/Game/Arbres/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/Arbres/%s.glb'%n),pr)
    sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
    for i in range(len(sm.static_materials)): sm.set_material(i,mat)
    sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_SIMPLE_AS_COMPLEX)
    EAL.save_loaded_asset(sm); unreal.log('LQM veg %s ext=%s'%(sm.get_path_name(),sm.get_bounds().box_extent))
