# Importe Imports_Tripo/SM_Nausicaa_Tripo.fbx -> /Game/Meshes/Tripo/SM_Nausicaa_Tripo (Nanite + collision complexe) avec un materiau PBR propre, et logue les bornes (cm).
import unreal,os
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); D='/Game/Meshes/Tripo/'; EAL=unreal.EditorAssetLibrary; L=unreal.MaterialEditingLibrary
mgr=unreal.InterchangeManager.get_interchange_manager_scripted(); pr=unreal.ImportAssetParameters(); pr.is_automated=True
if EAL.does_asset_exist(D+'SM_Nausicaa_Tripo'): EAL.delete_asset(D+'SM_Nausicaa_Tripo')
res=mgr.import_asset(D,unreal.InterchangeManager.create_source_data(os.path.join(ROOT,'Imports_Tripo','SM_Nausicaa_Tripo.fbx')),pr)
sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
ns=sm.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',True); sm.set_editor_property('nanite_settings',ns)
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
tex=[t for t in EAL.list_assets(D) if 'SM_Nausicaa_Tripo_' in t or 'Nausicaa' in t]
unreal.log_warning('LQM naus assets %s'%[os.path.basename(t) for t in tex])
pfx=[t.split('.')[0] for t in tex if t.endswith(('_basecolor','_normal','_roughness'))]
if EAL.does_asset_exist(D+'M_Tripo_Nausicaa'): EAL.delete_asset(D+'M_Tripo_Nausicaa')
m=unreal.AssetToolsHelpers.get_asset_tools().create_asset('M_Tripo_Nausicaa',D.rstrip('/'),unreal.Material,unreal.MaterialFactoryNew())
for t in [x.split('.')[0] for x in tex]:
    suf=t.rsplit('_',1)[1]
    if suf not in('basecolor','normal','roughness'): continue
    n=L.create_material_expression(m,unreal.MaterialExpressionTextureSample,-400,{'basecolor':0,'normal':250,'roughness':500}[suf]); n.set_editor_property('texture',EAL.load_asset(t))
    if suf=='normal': n.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
    L.connect_material_property(n,'R' if suf=='roughness' else 'RGB',{'basecolor':unreal.MaterialProperty.MP_BASE_COLOR,'normal':unreal.MaterialProperty.MP_NORMAL,'roughness':unreal.MaterialProperty.MP_ROUGHNESS}[suf])
m.set_editor_property('used_with_nanite',True); L.recompile_material(m); EAL.save_loaded_asset(m)
for i in range(len(sm.static_materials)): sm.set_material(i,m)
EAL.save_loaded_asset(sm); b=sm.get_bounds()
unreal.log_warning('LQM bornes naus origin=(%.0f,%.0f,%.0f) ext=(%.0f,%.0f,%.0f) slots=%d'%(b.origin.x,b.origin.y,b.origin.z,b.box_extent.x,b.box_extent.y,b.box_extent.z,len(sm.static_materials)))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
