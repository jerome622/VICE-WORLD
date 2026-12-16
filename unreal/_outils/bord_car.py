import unreal,glob
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
pr=unreal.ImportAssetParameters(); pr.is_automated=True
# bordures : recharge (gen_bordures a ete relance)
if EAL.does_directory_exist('/Game/Bordures'): EAL.delete_directory('/Game/Bordures')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Bordures_'): eas.destroy_actor(a)
pier=EAL.load_asset('/Game/Materials/MI_Naus_Pierre_Stylise'); nb2=0
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Bordures_*.glb')):
    r=mgr.import_asset('/Game/Bordures/',unreal.InterchangeManager.create_source_data(f),pr)
    m=[a for a in r if isinstance(a,unreal.StaticMesh)][0]
    for i in range(len(m.static_materials)): m.set_material(i,pier)
    bs=unreal.EditorStaticMeshLibrary.get_lod_build_settings(m,0)[0] if isinstance(unreal.EditorStaticMeshLibrary.get_lod_build_settings(m,0),tuple) else unreal.EditorStaticMeshLibrary.get_lod_build_settings(m,0)
    bs.set_editor_property('recompute_normals',True); bs.set_editor_property('recompute_tangents',True); unreal.EditorStaticMeshLibrary.set_lod_build_settings(m,0,bs)
    EAL.save_loaded_asset(m); b=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); b.set_actor_label('Bordures_%d'%nb2); b.static_mesh_component.set_static_mesh(m); nb2+=1
# carrosserie : 6 teintes selon la cellule de 300 u de la position de l'instance (le vernis reste a 0.15)
tp='/Game/Vehicules/citadine-jaune/Textures/'
texs=[t for t in EAL.list_assets(tp,recursive=False,include_folder=False)]
unreal.log('LQM car textures %s'%[(t.split('/')[-1],EAL.load_asset(t).get_editor_property('srgb'),str(EAL.load_asset(t).get_editor_property('compression_settings'))[-20:]) for t in texs])
base=[t for t in texs if EAL.load_asset(t).get_editor_property('srgb')][0]
p='/Game/Materials/M_Carrosserie'
mm=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset('M_Carrosserie','/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
L.delete_all_material_expressions(mm); mk=lambda c,x,y:L.create_material_expression(mm,c,x,y); C=L.connect_material_expressions
mm.set_editor_property('used_with_instanced_static_meshes',True)
ts=mk(unreal.MaterialExpressionTextureSampleParameter2D,-900,0); ts.set_editor_property('parameter_name','BaseCar'); ts.set_editor_property('texture',EAL.load_asset(base))
op=mk(unreal.MaterialExpressionObjectPositionWS,-900,250)
cu=mk(unreal.MaterialExpressionCustom,-600,0)
def ci(n):
    c=unreal.CustomInput(); c.set_editor_property('input_name',n); return c
cu.set_editor_property('inputs',[ci('Base'),ci('P')]); cu.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT4)
cu.set_editor_property('code','''float3 c=Base;
float g=dot(c,float3(0.299,0.587,0.114));   // texture d'origine en niveaux de gris
float y=step(0.35,g);                        // clair = carrosserie, sombre = pneus/calandre/vitres
float h=frac(sin(dot(floor(P.xy/300.0),float2(12.9898,78.233)))*43758.5453);
int k=(int)floor(h*6.0);
float3 pal[6]={float3(0.80,0.78,0.72),float3(0.42,0.44,0.47),float3(0.015,0.04,0.14),float3(0.17,0.012,0.02),float3(0.02,0.022,0.025),float3(0.52,0.42,0.28)};
float3 body=pal[clamp(k,0,5)];   // couleur unie : seules les 6 teintes pilotent la carrosserie
return float4(lerp(g.xxx,body,y),y);''')
C(ts,'RGB',cu,'Base'); C(op,'',cu,'P')
rgb=mk(unreal.MaterialExpressionComponentMask,-350,0); rgb.set_editor_property('r',True); rgb.set_editor_property('g',True); rgb.set_editor_property('b',True); C(cu,'',rgb,'')
al=mk(unreal.MaterialExpressionComponentMask,-350,200); al.set_editor_property('a',True); al.set_editor_property('r',False); al.set_editor_property('g',False); al.set_editor_property('b',False); C(cu,'',al,'')
L.connect_material_property(rgb,'',MP.MP_BASE_COLOR)
r0=mk(unreal.MaterialExpressionConstant,-350,300); r0.set_editor_property('r',0.6); r1=mk(unreal.MaterialExpressionConstant,-350,360); r1.set_editor_property('r',0.15)
lp=mk(unreal.MaterialExpressionLinearInterpolate,-150,300); C(r0,'',lp,'A'); C(r1,'',lp,'B'); C(al,'',lp,'Alpha'); L.connect_material_property(lp,'',MP.MP_ROUGHNESS)
m0=mk(unreal.MaterialExpressionConstant,-350,430); m0.set_editor_property('r',0.3); mu=mk(unreal.MaterialExpressionMultiply,-150,430); C(al,'',mu,'A'); C(m0,'',mu,'B'); L.connect_material_property(mu,'',MP.MP_METALLIC)
L.recompile_material(mm); EAL.save_loaded_asset(mm)
sm=EAL.load_asset('/Game/Vehicules/citadine-jaune/StaticMeshes/citadine-jaune'); b=sm.get_bounds()
unreal.log('LQM car bounds ext=(%.0f,%.0f,%.0f) slots=%d'%(b.box_extent.x,b.box_extent.y,b.box_extent.z,len(sm.static_materials)))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM bord_car ok bordures=%d'%nb2)

# lumiere : soleil 5500 K, ciel beige chaud neutre
for a in eas.get_all_level_actors():
    d=a.get_component_by_class(unreal.DirectionalLightComponent)
    if d and not isinstance(d,unreal.SkyLightComponent):
        d.set_editor_property('use_temperature',True); d.set_editor_property('temperature',5500.0); d.set_editor_property('light_color',unreal.Color(255,250,242,255))
    k=a.get_component_by_class(unreal.SkyLightComponent)
    if k:
        k.set_editor_property('lower_hemisphere_is_black',False); k.set_editor_property('lower_hemisphere_color',unreal.LinearColor(0.42,0.38,0.32,1)); k.set_editor_property('light_color',unreal.Color(255,238,220,255))
# marches / promenade : slots teal et bleu -> pierre grise
ac=[a for a in eas.get_all_level_actors() if a.get_component_by_class(unreal.StaticMeshComponent) and a.get_component_by_class(unreal.StaticMeshComponent).static_mesh and 'Acces' in a.get_component_by_class(unreal.StaticMeshComponent).static_mesh.get_name()]
for a in ac:
    c=a.get_component_by_class(unreal.StaticMeshComponent)
    for i in (9,15): c.set_material(i,pier)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM lumiere+acces ok')
