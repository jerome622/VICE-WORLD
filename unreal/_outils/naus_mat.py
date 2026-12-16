import unreal
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
# ---- verre de mur-rideau : vitrage reflechissant + meneaux/traverses, projete en monde
path='/Game/Materials/M_LQ_Verre'
m=EAL.load_asset(path) if EAL.does_asset_exist(path) else AT.create_asset('M_LQ_Verre','/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
L.delete_all_material_expressions(m)
mk=lambda c,x,y:L.create_material_expression(m,c,x,y)
wp=mk(unreal.MaterialExpressionWorldPosition,-900,0); pn=mk(unreal.MaterialExpressionPixelNormalWS,-900,150)
tn=mk(unreal.MaterialExpressionVectorParameter,-900,300); tn.set_editor_property('parameter_name','Tint'); tn.set_editor_property('default_value',unreal.LinearColor(0.03,0.10,0.13,1))
cu=mk(unreal.MaterialExpressionCustom,-500,100)
def ci(n):
    c=unreal.CustomInput(); c.set_editor_property('input_name',n); return c
cu.set_editor_property('inputs',[ci('P'),ci('N'),ci('C')]); cu.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT4)
cu.set_editor_property('code','''float3 n=normalize(N);
float h=-P.x*n.y+P.y*n.x;
float fx=frac(h/185.0); float fz=frac(P.z/150.0);
float mx=1.0-smoothstep(0.0,0.035,min(fx,1.0-fx));
float mz=1.0-smoothstep(0.0,0.045,min(fz,1.0-fz));
float fr=saturate(mx+mz);
float vert=saturate((0.4-abs(n.z))*6.0);
fr=lerp(0.0,fr,vert);
float cell=frac(sin(floor(h/185.0)*12.9+floor(P.z/150.0)*7.7)*43758.5);
float3 glass=C*(0.7+0.6*cell);
float3 frame=float3(0.30,0.32,0.33);
return float4(lerp(glass,frame,fr),fr);''')
for nm,src in (('P',wp),('N',pn),('C',tn)): L.connect_material_expressions(src,'',cu,nm)
rgb=mk(unreal.MaterialExpressionComponentMask,-250,0); rgb.set_editor_property('r',True); rgb.set_editor_property('g',True); rgb.set_editor_property('b',True); rgb.set_editor_property('a',False)
L.connect_material_expressions(cu,'',rgb,''); L.connect_material_property(rgb,'',MP.MP_BASE_COLOR)
al=mk(unreal.MaterialExpressionComponentMask,-250,200); al.set_editor_property('r',False); al.set_editor_property('g',False); al.set_editor_property('b',False); al.set_editor_property('a',True)
L.connect_material_expressions(cu,'',al,'')
def lerp2(a,b,y):
    A=mk(unreal.MaterialExpressionConstant,-250,y); A.set_editor_property('r',a); B=mk(unreal.MaterialExpressionConstant,-250,y+50); B.set_editor_property('r',b)
    l=mk(unreal.MaterialExpressionLinearInterpolate,-60,y); L.connect_material_expressions(A,'',l,'A'); L.connect_material_expressions(B,'',l,'B'); L.connect_material_expressions(al,'',l,'Alpha'); return l
L.connect_material_property(lerp2(0.04,0.45,300),'',MP.MP_ROUGHNESS)
L.connect_material_property(lerp2(0.55,0.8,450),'',MP.MP_METALLIC)
sp=mk(unreal.MaterialExpressionConstant,-60,600); sp.set_editor_property('r',0.9); L.connect_material_property(sp,'',MP.MP_SPECULAR)
m.set_editor_property('used_with_instanced_static_meshes',True)
L.recompile_material(m); EAL.save_loaded_asset(m)
# ---- instances : toit blanc, vieux toit ardoise, facades pierre claire
master=EAL.load_asset('/Game/Materials/M_LQ_Surface')
def mi(name,alb,nrm,tile,col,rough,ns=1.0):
    p='/Game/Materials/'+name
    x=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(name,'/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
    x.set_editor_property('parent',master)
    L.set_material_instance_texture_parameter_value(x,'Albedo',EAL.load_asset('/Game/Textures/T_'+alb)); L.set_material_instance_texture_parameter_value(x,'Normal',EAL.load_asset('/Game/Textures/T_'+nrm))
    L.set_material_instance_scalar_parameter_value(x,'TileCm',tile); L.set_material_instance_scalar_parameter_value(x,'Roughness',rough); L.set_material_instance_scalar_parameter_value(x,'NormalStrength',ns)
    L.set_material_instance_vector_parameter_value(x,'Tint',unreal.LinearColor(*col,1)); L.update_material_instance(x); EAL.save_loaded_asset(x); return x
toit=mi('MI_Naus_Toit','enduit','enduit_n',450,(1.15,1.12,1.05),0.55,0.5)
ard=mi('MI_Naus_Ardoise','ardoise','ardoise_n',170,(1.4,1.4,1.4),0.55)
pierre=mi('MI_Naus_Pierre','dalles','dalles_n',380,(1.05,1.0,0.92),0.72)
calc=mi('MI_Naus_Calcaire','calcaire','calcaire_n',240,(1.0,0.97,0.9),0.8)
verre=EAL.load_asset('/Game/Materials/M_LQ_Verre')
sm=EAL.load_asset('/Game/SecteurTemoin/SM_Nausicaa')
assign={0:toit,1:ard,10:pierre,11:calc,9:calc}
for i in (2,6,12,13,14): assign[i]=verre
for i,mat in assign.items(): sm.set_material(i,mat)
EAL.save_loaded_asset(sm)
unreal.log("LQM naus mat ok")
