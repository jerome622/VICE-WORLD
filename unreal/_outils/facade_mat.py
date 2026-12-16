import unreal
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
path='/Game/Materials/M_LQ_Facade'
if EAL.does_asset_exist(path):
    m=EAL.load_asset(path); L.delete_all_material_expressions(m)
else:
    m=AT.create_asset('M_LQ_Facade','/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
MP=unreal.MaterialProperty
mk=lambda c,x,y:L.create_material_expression(m,c,x,y)
wp=mk(unreal.MaterialExpressionWorldPosition,-900,0)
pn=mk(unreal.MaterialExpressionPixelNormalWS,-900,150)
tn=mk(unreal.MaterialExpressionVectorParameter,-900,300); tn.set_editor_property('parameter_name','Tint'); tn.set_editor_property('default_value',unreal.LinearColor(.8,.75,.65,1))
uvn=mk(unreal.MaterialExpressionCustom,-700,450)
def ci0(n):
    c=unreal.CustomInput(); c.set_editor_property('input_name',n); return c
uvn.set_editor_property('inputs',[ci0('P'),ci0('N')])
uvn.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT2)
uvn.set_editor_property('code','float3 n=normalize(N); float h=-P.x*n.y+P.y*n.x; return float2(h/280.0,-P.z/280.0);')
L.connect_material_expressions(wp,'',uvn,'P'); L.connect_material_expressions(pn,'',uvn,'N')
ts=mk(unreal.MaterialExpressionTextureSampleParameter2D,-500,450); ts.set_editor_property('parameter_name','Plaster'); ts.set_editor_property('texture',EAL.load_asset('/Game/Textures/T_enduit'))
L.connect_material_expressions(uvn,'',ts,'UVs')
nts=mk(unreal.MaterialExpressionTextureSampleParameter2D,-500,650); nts.set_editor_property('parameter_name','PlasterN'); nts.set_editor_property('texture',EAL.load_asset('/Game/Textures/T_enduit_n')); nts.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
L.connect_material_expressions(uvn,'',nts,'UVs')
cu=mk(unreal.MaterialExpressionCustom,-500,100)
def ci(n):
    c=unreal.CustomInput(); c.set_editor_property('input_name',n); return c
cu.set_editor_property('inputs',[ci('P'),ci('N'),ci('C'),ci('T')])
cu.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT4)
cu.set_editor_property('code','''float3 n=normalize(N);
float vert=saturate((0.35-abs(n.z))*8.0);
float h=-P.x*n.y+P.y*n.x;
float cx=floor(h/380.0); float cz=floor(P.z/340.0);
float fx=frac(h/380.0); float fz=frac(P.z/340.0);
float win=smoothstep(0.20,0.24,fx)*(1.0-smoothstep(0.62,0.66,fx))*smoothstep(0.26,0.30,fz)*(1.0-smoothstep(0.78,0.82,fz));
float frame=smoothstep(0.17,0.20,fx)*(1.0-smoothstep(0.66,0.69,fx))*smoothstep(0.23,0.26,fz)*(1.0-smoothstep(0.82,0.85,fz));
float g=win*vert; float fr=saturate(frame-win)*vert;
float v1=frac(sin(cx*12.9+cz*7.7)*43758.5);
float3 plaster=lerp(C*(0.82+0.18*v1)*saturate(T*1.5),float3(0.80,0.76,0.66),0.28);   // creme plus clair : blanc casse / beige sable / pierre claire
float3 glass=float3(0.02,0.035,0.05)*(0.6+0.8*frac(sin(cx*5.3+cz*3.1)*9999.7));
float3 col=lerp(plaster,glass,g);
col=lerp(col,C*0.45,fr);
return float4(col,g);''')
for nm,src in (('P',wp),('N',pn),('C',tn),('T',ts)): L.connect_material_expressions(src,'',cu,nm)
rgb=mk(unreal.MaterialExpressionComponentMask,-250,0); rgb.set_editor_property('r',True); rgb.set_editor_property('g',True); rgb.set_editor_property('b',True); rgb.set_editor_property('a',False)
L.connect_material_expressions(cu,'',rgb,'')
# variation mondiale 0.92-1.08 sur le crepi seulement (masque = 1 - vitre/cadre), pour casser l'uniformite entre blocs
wp2=mk(unreal.MaterialExpressionWorldPosition,-900,900); xy=mk(unreal.MaterialExpressionComponentMask,-750,900); xy.set_editor_property('r',True); xy.set_editor_property('g',True); L.connect_material_expressions(wp2,'',xy,'')
dv=mk(unreal.MaterialExpressionDivide,-600,900); kk=mk(unreal.MaterialExpressionConstant,-750,980); kk.set_editor_property('r',1500.0); L.connect_material_expressions(xy,'',dv,'A'); L.connect_material_expressions(kk,'',dv,'B')
nzz=mk(unreal.MaterialExpressionNoise,-450,900); L.connect_material_expressions(dv,'',nzz,'Position'); nzz.set_editor_property('scale',1.0); nzz.set_editor_property('levels',3); nzz.set_editor_property('output_min',0.92); nzz.set_editor_property('output_max',1.08)
one2=mk(unreal.MaterialExpressionConstant,-450,980); one2.set_editor_property('r',1.0)
g2=mk(unreal.MaterialExpressionComponentMask,-450,1060); g2.set_editor_property('r',False); g2.set_editor_property('g',False); g2.set_editor_property('b',False); g2.set_editor_property('a',True); L.connect_material_expressions(cu,'',g2,'')
mx=mk(unreal.MaterialExpressionLinearInterpolate,-250,950); L.connect_material_expressions(nzz,'',mx,'A'); L.connect_material_expressions(one2,'',mx,'B'); L.connect_material_expressions(g2,'',mx,'Alpha')
vm=mk(unreal.MaterialExpressionMultiply,-100,0); L.connect_material_expressions(rgb,'',vm,'A'); L.connect_material_expressions(mx,'',vm,'B')
L.connect_material_property(vm,'',MP.MP_BASE_COLOR)
al=mk(unreal.MaterialExpressionComponentMask,-250,200); al.set_editor_property('r',False); al.set_editor_property('g',False); al.set_editor_property('b',False); al.set_editor_property('a',True)
L.connect_material_expressions(cu,'',al,'')
r0=mk(unreal.MaterialExpressionConstant,-250,300); r0.set_editor_property('r',0.9)
r1=mk(unreal.MaterialExpressionConstant,-250,360); r1.set_editor_property('r',0.05)
lp=mk(unreal.MaterialExpressionLinearInterpolate,-60,300)
L.connect_material_expressions(r0,'',lp,'A'); L.connect_material_expressions(r1,'',lp,'B'); L.connect_material_expressions(al,'',lp,'Alpha')
L.connect_material_property(lp,'',MP.MP_ROUGHNESS)
m02=mk(unreal.MaterialExpressionConstant,-250,420); m02.set_editor_property('r',0.2)
mm=mk(unreal.MaterialExpressionMultiply,-60,420); L.connect_material_expressions(al,'',mm,'A'); L.connect_material_expressions(m02,'',mm,'B')
L.connect_material_property(mm,'',MP.MP_METALLIC)
vn=mk(unreal.MaterialExpressionVertexNormalWS,-900,1250)
cn=mk(unreal.MaterialExpressionCustom,-500,1250)
cn.set_editor_property('inputs',[ci('P'),ci('N')]); cn.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT3)
cn.set_editor_property('code','''float3 n=normalize(N);
float vert=saturate((0.35-abs(n.z))*8.0);
float3 t=normalize(float3(-n.y,n.x,0.0001));
float h=-P.x*n.y+P.y*n.x;
float2 off[3]={float2(0,0),float2(2.0,0),float2(0,2.0)};
float hh[3];
for(int i=0;i<3;i++){
 float fx=frac((h+off[i].x)/380.0); float fz=frac((P.z+off[i].y)/340.0);
 float win=smoothstep(0.20,0.24,fx)*(1.0-smoothstep(0.62,0.66,fx))*smoothstep(0.26,0.30,fz)*(1.0-smoothstep(0.78,0.82,fz));
 float frame=smoothstep(0.17,0.20,fx)*(1.0-smoothstep(0.66,0.69,fx))*smoothstep(0.23,0.26,fz)*(1.0-smoothstep(0.82,0.85,fz));
 hh[i]=-5.0*win+1.5*(frame-win);
}
float gx=(hh[1]-hh[0])/2.0; float gz=(hh[2]-hh[0])/2.0;
return normalize(n-vert*(gx*t+gz*float3(0,0,1)));''')
L.connect_material_expressions(wp,'',cn,'P'); L.connect_material_expressions(vn,'',cn,'N')
m.set_editor_property('tangent_space_normal',False)
L.connect_material_property(cn,'',MP.MP_NORMAL)
m.set_editor_property('used_with_instanced_static_meshes',True)
L.recompile_material(m); EAL.save_loaded_asset(m)
unreal.log("LQM facade ok")
