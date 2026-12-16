import unreal,glob
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
master=EAL.load_asset('/Game/Materials/M_LQ_Stylise')
def mi(name,alb,nrm,tint,sat,ns,rscale,tile=1.0,walign=0.0,wtile=200.0,rnoise=0.0,rough_off=0.0):
    p='/Game/Materials/'+name
    m=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(name,'/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
    m.set_editor_property('parent',master)
    if alb: L.set_material_instance_texture_parameter_value(m,'Albedo',EAL.load_asset('/Game/Textures/'+alb))
    if nrm: L.set_material_instance_texture_parameter_value(m,'Normal',EAL.load_asset('/Game/Textures/'+nrm))
    for k,v in (('Saturation',sat),('NormalStrength',ns),('RoughnessScale',rscale),('Tiling',tile),('WorldAligned',walign),('WorldTileCm',wtile),('RoughNoise',rnoise),('RoughnessOffset',rough_off)):
        L.set_material_instance_scalar_parameter_value(m,k,v)
    L.set_material_instance_vector_parameter_value(m,'Tint',unreal.LinearColor(*tint,1)); L.update_material_instance(m); EAL.save_loaded_asset(m); return m
pierre=mi('MI_Naus_Pierre_Stylise','T_dalles','T_dalles_n',(0.86,0.85,0.82),0.3,0.55,0.65,tile=0.5)
asph=mi('MI_Asphalte_Stylise','T_asphalte','T_asphalte_n',(0.5,0.5,0.52),0.0,0.7,0.55,walign=1.0,wtile=250.0,rnoise=0.08)
beton=mi('MI_Beton_Trottoir','T_dalles','T_dalles_n',(0.88,0.86,0.83),0.25,0.6,0.8,walign=1.0,wtile=107.0)
marq=mi('MI_Marquage_Blanc',None,None,(0.9,0.9,0.88),0.0,0.0,0.6,walign=1.0,wtile=100.0)
def slots(path,setter):
    ps=[a for a in EAL.list_assets('/'.join(path.split('/')[:-1]),recursive=True,include_folder=False) if a.split('.')[0].endswith(path.split('/')[-1])]
    sm=EAL.load_asset(ps[0])
    for i,s in enumerate(sm.static_materials):
        m=setter(i,str(s.material_slot_name))
        if m: sm.set_material(i,m)
    EAL.save_loaded_asset(sm)
slots('/Game/SecteurTemoin/SM_Acces',lambda i,n: pierre if i in (5,8,11,12,16) else None)
slots('/Game/NausDetails/NausDetails',lambda i,n: pierre if n=='dallage_parvis' else None)
slots('/Game/SecteurTemoin/SM_Voirie',lambda i,n: asph if i in (0,4) else (beton if i in (1,5) else None))
slots('/Game/VilleSol/VilleSol',lambda i,n: {'sol':beton,'place':beton,'trottoir':beton,'route':asph}.get(n))
# marquages
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Marquages_'): eas.destroy_actor(a)
if EAL.does_directory_exist('/Game/Marquages'): EAL.delete_directory('/Game/Marquages')
pr=unreal.ImportAssetParameters(); pr.is_automated=True; nb=0
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Marquages_*.glb')):
    r=mgr.import_asset('/Game/Marquages/',unreal.InterchangeManager.create_source_data(f),pr)
    m=[a for a in r if isinstance(a,unreal.StaticMesh)][0]
    for i in range(len(m.static_materials)): m.set_material(i,marq)
    m.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    EAL.save_loaded_asset(m); b=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); b.set_actor_label('Marquages_%d'%nb); b.static_mesh_component.set_static_mesh(m); b.static_mesh_component.set_collision_enabled(unreal.CollisionEnabled.NO_COLLISION); nb+=1
# bordures : recharge (gen_bordures a ete relance)
if EAL.does_directory_exist('/Game/Bordures'): EAL.delete_directory('/Game/Bordures')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Bordures_'): eas.destroy_actor(a)
pier=EAL.load_asset('/Game/Materials/MI_PierreQuai'); nb2=0
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Bordures_*.glb')):
    r=mgr.import_asset('/Game/Bordures/',unreal.InterchangeManager.create_source_data(f),pr)
    m=[a for a in r if isinstance(a,unreal.StaticMesh)][0]
    for i in range(len(m.static_materials)): m.set_material(i,pier)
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
float y=saturate(((c.r+c.g)*0.5-c.b-0.12)*3.0)*step(0.35,c.r)*step(0.25,c.g);   // zone jaune = carrosserie
float h=frac(sin(dot(floor(P.xy/300.0),float2(12.9898,78.233)))*43758.5453);
int k=(int)floor(h*6.0);
float3 pal[6]={float3(0.80,0.78,0.72),float3(0.42,0.44,0.47),float3(0.015,0.04,0.14),float3(0.17,0.012,0.02),float3(0.02,0.022,0.025),float3(0.52,0.42,0.28)};
float3 body=pal[clamp(k,0,5)]*saturate(dot(c,float3(0.3,0.59,0.11))*1.5+0.35);
return float4(lerp(c,body,y),y);''')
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
unreal.log('LQM mat_pass ok marquages=%d bordures=%d'%(nb,nb2))
