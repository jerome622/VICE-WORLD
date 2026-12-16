import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
def newmat(name):
    p='/Game/Aquarium/'+name
    m=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(name,'/Game/Aquarium',unreal.Material,unreal.MaterialFactoryNew())
    L.delete_all_material_expressions(m); m.set_editor_property('used_with_instanced_static_meshes',True); return m
def mk(m,c,x,y): return L.create_material_expression(m,c,x,y)
def const(m,v,y,prop):
    c=mk(m,unreal.MaterialExpressionConstant,-300,y); c.set_editor_property('r',v); L.connect_material_property(c,'',prop); return c
def col(m,rgb,y,prop):
    c=mk(m,unreal.MaterialExpressionConstant3Vector,-300,y); c.set_editor_property('constant',unreal.LinearColor(*rgb,1)); L.connect_material_property(c,'',prop); return c
# --- peau de phoque : gris tachete, ventre clair
m=newmat('M_Peau')
tc=mk(m,unreal.MaterialExpressionTextureCoordinate,-900,0)
cu=mk(m,unreal.MaterialExpressionCustom,-500,0)
ci=unreal.CustomInput(); ci.set_editor_property('input_name','UV'); cu.set_editor_property('inputs',[ci]); cu.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT3)
cu.set_editor_property('code','''float2 g=UV*float2(34.0,16.0); float2 c=floor(g); float2 f=frac(g)-0.5;
float h1=frac(sin(dot(c,float2(12.9898,78.233)))*43758.5453); float h2=frac(sin(dot(c,float2(39.346,11.135)))*24634.6345);
float2 o=(float2(h1,h2)-0.5)*0.5; float d=length(f-o); float sp=(1.0-smoothstep(0.08,0.2+0.18*h2,d))*step(0.35,h1);
float belly=smoothstep(0.55,0.85,UV.y)*0.0+smoothstep(0.5,0.7,0.5-0.5*cos(UV.y*6.28318));
float3 back=float3(0.20,0.19,0.17); float3 under=float3(0.42,0.40,0.36);
float3 baseC=lerp(back,under,belly); return lerp(baseC,float3(0.025,0.022,0.02),sp*0.85);''')
L.connect_material_expressions(tc,'',cu,'UV'); L.connect_material_property(cu,'',MP.MP_BASE_COLOR)
const(m,0.5,200,MP.MP_ROUGHNESS); const(m,0.5,260,MP.MP_SPECULAR)
L.recompile_material(m); EAL.save_loaded_asset(m); peau=m
m=newmat('M_Noir'); col(m,(0.01,0.01,0.01),0,MP.MP_BASE_COLOR); const(m,0.15,100,MP.MP_ROUGHNESS); L.recompile_material(m); EAL.save_loaded_asset(m); noir=m
# --- vitre de bassin : quasi transparente, reflets
m=newmat('M_Vitre'); m.set_editor_property('blend_mode',unreal.BlendMode.BLEND_TRANSLUCENT); m.set_editor_property('two_sided',True)
col(m,(0.05,0.12,0.14),0,MP.MP_BASE_COLOR); const(m,0.03,100,MP.MP_ROUGHNESS); const(m,1.0,160,MP.MP_SPECULAR); const(m,0.07,220,MP.MP_OPACITY)
L.recompile_material(m); EAL.save_loaded_asset(m)
# --- eau du bassin : volume bleu-vert translucide, leger halo
m=newmat('M_EauBassin'); m.set_editor_property('blend_mode',unreal.BlendMode.BLEND_TRANSLUCENT); m.set_editor_property('two_sided',True)
col(m,(0.01,0.16,0.2),0,MP.MP_BASE_COLOR); col(m,(0.0,0.05,0.07),80,MP.MP_EMISSIVE_COLOR); const(m,0.04,160,MP.MP_ROUGHNESS); const(m,0.5,220,MP.MP_OPACITY)
L.recompile_material(m); EAL.save_loaded_asset(m)
# --- import du phoque
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
sd=unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/Phoque/Phoque.glb')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
res=mgr.import_asset('/Game/Aquarium/',sd,pr)
sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
for i,s in enumerate(sm.static_materials): sm.set_material(i,peau if str(s.material_slot_name)=='Peau' else noir)
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_SIMPLE_AS_COMPLEX)
EAL.save_loaded_asset(sm); b=sm.get_bounds()
unreal.log("LQM phoque %s ext=%s"%(sm.get_path_name(),b.box_extent))
unreal.log("LQM aqua ok")
