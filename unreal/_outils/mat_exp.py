import unreal
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
MP=unreal.MaterialProperty; C=L.connect_material_expressions
def newm(n):
    p='/Game/Materials/'+n
    if EAL.does_asset_exist(p): EAL.delete_asset(p)
    return AT.create_asset(n,'/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
def ci(n):
    c=unreal.CustomInput(); c.set_editor_property('input_name',n); return c
# T1 : custom simple float3
m=newm('MT_1'); mk=lambda c,x,y:L.create_material_expression(m,c,x,y)
wp=mk(unreal.MaterialExpressionWorldPosition,-600,0); cu=mk(unreal.MaterialExpressionCustom,-300,0)
cu.set_editor_property('inputs',[ci('P')]); cu.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT3); cu.set_editor_property('code','return frac(P/200.0);')
C(wp,'',cu,'P'); L.connect_material_property(cu,'',MP.MP_BASE_COLOR); L.recompile_material(m); EAL.save_loaded_asset(m)
# T2 : custom float2 -> mask
m=newm('MT_2'); mk=lambda c,x,y:L.create_material_expression(m,c,x,y)
wp=mk(unreal.MaterialExpressionWorldPosition,-600,0); cu=mk(unreal.MaterialExpressionCustom,-300,0)
cu.set_editor_property('inputs',[ci('P'),ci('Tile')]); cu.set_editor_property('output_type',unreal.CustomMaterialOutputType.CMOT_FLOAT4); cu.set_editor_property('code','float h=frac(sin(dot(floor(P.xy/Tile),float2(12.9898,78.233)))*43758.5453); return float4(h,h,h,1);')
t=mk(unreal.MaterialExpressionScalarParameter,-600,150); t.set_editor_property('parameter_name','Tile'); t.set_editor_property('default_value',900.0)
C(wp,'',cu,'P'); C(t,'',cu,'Tile'); mm=mk(unreal.MaterialExpressionComponentMask,-100,0); mm.set_editor_property('r',True); mm.set_editor_property('g',True); mm.set_editor_property('b',True); C(cu,'',mm,'')
L.connect_material_property(mm,'',MP.MP_BASE_COLOR); L.recompile_material(m); EAL.save_loaded_asset(m)
# T3 : Noise natif
m=newm('MT_3'); mk=lambda c,x,y:L.create_material_expression(m,c,x,y)
wp=mk(unreal.MaterialExpressionWorldPosition,-700,0); k=mk(unreal.MaterialExpressionConstant3Vector,-700,150); k.set_editor_property('constant',unreal.LinearColor(1/2500.,1/2500.,0,0))
mu=mk(unreal.MaterialExpressionMultiply,-500,0); C(wp,'',mu,'A'); C(k,'',mu,'B')
nz=mk(unreal.MaterialExpressionNoise,-300,0); C(mu,'',nz,'Position'); nz.set_editor_property('scale',1.0); nz.set_editor_property('output_min',0.85); nz.set_editor_property('output_max',1.15); nz.set_editor_property('levels',2)
L.connect_material_property(nz,'',MP.MP_BASE_COLOR); L.recompile_material(m); EAL.save_loaded_asset(m)
unreal.log('LQM exp done')
