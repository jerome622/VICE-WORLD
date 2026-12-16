import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
m=EAL.load_asset('/Game/Materials/M_Carrosserie')
done=0
for x in m.get_editor_property('expression_collection').get_editor_property('expressions') if hasattr(m,'expression_collection') else []: pass
# retrouve l'echantillon de texture via le noeud connecte a Base_Color -> plus simple : on reconstruit
tp='/Game/Vehicules/citadine-jaune/Textures/'
texs=[t for t in EAL.list_assets(tp,recursive=False,include_folder=False)]
base=[t for t in texs if EAL.load_asset(t).get_editor_property('srgb')][0]
MP=unreal.MaterialProperty
L.delete_all_material_expressions(m); mk=lambda c,x,y:L.create_material_expression(m,c,x,y); C=L.connect_material_expressions
ts=mk(unreal.MaterialExpressionTextureSampleParameter2D,-900,0); ts.set_editor_property('parameter_name','BaseCar'); ts.set_editor_property('texture',EAL.load_asset(base))
ts.set_editor_property('mip_value_mode',unreal.TextureMipValueMode.TMVM_MIP_LEVEL); ts.set_editor_property('const_mip_value',5)  # flou : motif de camouflage moyenne en un gris stable
op=mk(unreal.MaterialExpressionObjectPositionWS,-900,250)
cu=mk(unreal.MaterialExpressionCustom,-600,0)
def ci(n):
    c=unreal.CustomInput(); c.set_editor_property('input_name',n); return c
cu.set_editor_property('inputs',[ci('Base'),ci('P')]); cu.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT4)
cu.set_editor_property('code','''float g=dot(Base,float3(0.299,0.587,0.114));
float y=smoothstep(0.20,0.30,g);
float h=frac(sin(dot(floor(P.xy/300.0),float2(12.9898,78.233)))*43758.5453);
int k=(int)floor(h*6.0);
float3 pal[6]={float3(0.80,0.78,0.72),float3(0.42,0.44,0.47),float3(0.015,0.04,0.14),float3(0.17,0.012,0.02),float3(0.02,0.022,0.025),float3(0.52,0.42,0.28)};
float3 body=pal[clamp(k,0,5)];
return float4(lerp(float3(0.02,0.02,0.025),body,y),y);''')
C(ts,'RGB',cu,'Base'); C(op,'',cu,'P')
rgb=mk(unreal.MaterialExpressionComponentMask,-350,0); rgb.set_editor_property('r',True); rgb.set_editor_property('g',True); rgb.set_editor_property('b',True); C(cu,'',rgb,'')
al=mk(unreal.MaterialExpressionComponentMask,-350,200); al.set_editor_property('a',True); al.set_editor_property('r',False); al.set_editor_property('g',False); al.set_editor_property('b',False); C(cu,'',al,'')
L.connect_material_property(rgb,'',MP.MP_BASE_COLOR)
r0=mk(unreal.MaterialExpressionConstant,-350,300); r0.set_editor_property('r',0.6); r1=mk(unreal.MaterialExpressionConstant,-350,360); r1.set_editor_property('r',0.15)
lp=mk(unreal.MaterialExpressionLinearInterpolate,-150,300); C(r0,'',lp,'A'); C(r1,'',lp,'B'); C(al,'',lp,'Alpha'); L.connect_material_property(lp,'',MP.MP_ROUGHNESS)
m0=mk(unreal.MaterialExpressionConstant,-350,430); m0.set_editor_property('r',0.3); mu=mk(unreal.MaterialExpressionMultiply,-150,430); C(al,'',mu,'A'); C(m0,'',mu,'B'); L.connect_material_property(mu,'',MP.MP_METALLIC)
L.recompile_material(m); EAL.save_loaded_asset(m); unreal.log('LQM car ok')
