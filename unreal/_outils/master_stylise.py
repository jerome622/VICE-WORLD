import unreal
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
path='/Game/Materials/M_LQ_Stylise'
if EAL.does_asset_exist(path):
    m=EAL.load_asset(path); L.delete_all_material_expressions(m)
else:
    m=AT.create_asset('M_LQ_Stylise','/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
MP=unreal.MaterialProperty
mk=lambda c,x,y:L.create_material_expression(m,c,x,y)
def sp(name,val,x,y):
    n=mk(unreal.MaterialExpressionScalarParameter,x,y); n.set_editor_property('parameter_name',name); n.set_editor_property('default_value',val); return n
def tex(name,asset,x,y,normal=False):
    t=mk(unreal.MaterialExpressionTextureSampleParameter2D,x,y); t.set_editor_property('parameter_name',name); t.set_editor_property('texture',EAL.load_asset(asset))
    if normal: t.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
    return t
C=L.connect_material_expressions
# UV = TexCoord * Tiling
uv=mk(unreal.MaterialExpressionTextureCoordinate,-1300,0); til=sp('Tiling',1.0,-1300,150)
uv_t=mk(unreal.MaterialExpressionMultiply,-1100,50); C(uv,'',uv_t,'A'); C(til,'',uv_t,'B')       # UV du mesh x Tiling
wp=mk(unreal.MaterialExpressionWorldPosition,-1500,300); xy=mk(unreal.MaterialExpressionComponentMask,-1300,300); xy.set_editor_property('r',True); xy.set_editor_property('g',True); C(wp,'',xy,'')
wcm=sp('WorldTileCm',200.0,-1300,380); uv_w=mk(unreal.MaterialExpressionDivide,-1100,300); C(xy,'',uv_w,'A'); C(wcm,'',uv_w,'B')   # alignement monde (aplats : chaussees)
wal=sp('WorldAligned',0.0,-1100,450)
uvm=mk(unreal.MaterialExpressionLinearInterpolate,-900,150); C(uv_t,'',uvm,'A'); C(uv_w,'',uvm,'B'); C(wal,'',uvm,'Alpha')
# couleur : texture x teinte, puis saturation (1 = neutre, 0 = gris, >1 = vive)
alb=tex('Albedo','/Engine/EngineResources/WhiteSquareTexture',-900,-100); C(uvm,'',alb,'UVs')
tint=mk(unreal.MaterialExpressionVectorParameter,-900,100); tint.set_editor_property('parameter_name','Tint'); tint.set_editor_property('default_value',unreal.LinearColor(1,1,1,1))
col=mk(unreal.MaterialExpressionMultiply,-650,0); C(alb,'RGB',col,'A'); C(tint,'',col,'B')
sat=sp('Saturation',1.0,-650,200); one=mk(unreal.MaterialExpressionConstant,-650,280); one.set_editor_property('r',1.0)
frac=mk(unreal.MaterialExpressionSubtract,-480,230); C(one,'',frac,'A'); C(sat,'',frac,'B')   # Fraction = 1 - Saturation
lk=mk(unreal.MaterialExpressionConstant3Vector,-320,180); lk.set_editor_property('constant',unreal.LinearColor(0.3,0.59,0.11,0))   # saturation sans noeud Desaturation (entree jamais reliee)
ld=mk(unreal.MaterialExpressionDotProduct,-200,180); C(col,'',ld,'A'); C(lk,'',ld,'B')
l1=mk(unreal.MaterialExpressionConstant3Vector,-320,300); l1.set_editor_property('constant',unreal.LinearColor(1,1,1,0))
lg=mk(unreal.MaterialExpressionMultiply,-80,180); C(ld,'',lg,'A'); C(l1,'',lg,'B')
des=mk(unreal.MaterialExpressionLinearInterpolate,40,60); C(lg,'',des,'A'); C(col,'',des,'B'); C(sat,'',des,'Alpha')
L.connect_material_property(des,'',MP.MP_BASE_COLOR)
# normale : NormalStrength 0 = plat, 1 = normal map complete
nrm=tex('Normal','/Engine/EngineMaterials/DefaultNormal',-900,350,True); C(uvm,'',nrm,'UVs')
ns=sp('NormalStrength',1.0,-900,560); flat=mk(unreal.MaterialExpressionConstant3Vector,-700,500); flat.set_editor_property('constant',unreal.LinearColor(0,0,1,0))
fl=mk(unreal.MaterialExpressionLinearInterpolate,-500,420); C(flat,'',fl,'A'); C(nrm,'RGB',fl,'B'); C(ns,'',fl,'Alpha')
L.connect_material_property(fl,'',MP.MP_NORMAL)
# rugosite : texture (canal R) x RoughnessScale + RoughnessOffset, clampee
rt=tex('RoughnessMap','/Engine/EngineResources/WhiteSquareTexture',-900,700); C(uvm,'',rt,'UVs')
rs=sp('RoughnessScale',1.0,-700,760); ro=sp('RoughnessOffset',0.0,-700,840)
rm=mk(unreal.MaterialExpressionMultiply,-480,720); C(rt,'R',rm,'A'); C(rs,'',rm,'B')
ra=mk(unreal.MaterialExpressionAdd,-320,760); C(rm,'',ra,'A'); C(ro,'',ra,'B')
nzr=mk(unreal.MaterialExpressionNoise,-480,980); rdiv=mk(unreal.MaterialExpressionDivide,-650,980); rk=mk(unreal.MaterialExpressionConstant,-800,1040); rk.set_editor_property('r',150.0)
C(xy,'',rdiv,'A'); C(rk,'',rdiv,'B'); C(rdiv,'',nzr,'Position'); nzr.set_editor_property('scale',1.0); nzr.set_editor_property('levels',3); nzr.set_editor_property('output_min',-1.0); nzr.set_editor_property('output_max',1.0)
rn=sp('RoughNoise',0.0,-480,1060); rnm=mk(unreal.MaterialExpressionMultiply,-320,1000); C(nzr,'',rnm,'A'); C(rn,'',rnm,'B')
rsum=mk(unreal.MaterialExpressionAdd,-250,800); C(ra,'',rsum,'A'); C(rnm,'',rsum,'B')
rc=mk(unreal.MaterialExpressionSaturate,-180,760); C(rsum,'',rc,'')
L.connect_material_property(rc,'',MP.MP_ROUGHNESS)
met=sp('Metallic',0.0,-320,880); L.connect_material_property(met,'',MP.MP_METALLIC)
sps=sp('Specular',0.5,-320,940); L.connect_material_property(sps,'',MP.MP_SPECULAR)
m.set_editor_property('used_with_instanced_static_meshes',True)
L.recompile_material(m); EAL.save_loaded_asset(m)
mi_p='/Game/Materials/MI_Stylise_Test'
mi=EAL.load_asset(mi_p) if EAL.does_asset_exist(mi_p) else AT.create_asset('MI_Stylise_Test','/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
mi.set_editor_property('parent',m); L.set_material_instance_scalar_parameter_value(mi,'Saturation',1.2); L.update_material_instance(mi); EAL.save_loaded_asset(mi)
unreal.log('LQM stylise ok')
