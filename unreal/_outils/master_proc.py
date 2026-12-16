import unreal
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
path='/Game/Materials/M_LQ_Procedural'
if EAL.does_asset_exist(path):
    m=EAL.load_asset(path); L.delete_all_material_expressions(m)
else:
    m=AT.create_asset('M_LQ_Procedural','/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
MP=unreal.MaterialProperty; C=L.connect_material_expressions
mk=lambda c,x,y:L.create_material_expression(m,c,x,y)
def sp(n,v,x,y):
    e=mk(unreal.MaterialExpressionScalarParameter,x,y); e.set_editor_property('parameter_name',n); e.set_editor_property('default_value',v); return e
def tx(n,a,x,y,nrm=False):
    t=mk(unreal.MaterialExpressionTextureSampleParameter2D,x,y); t.set_editor_property('parameter_name',n); t.set_editor_property('texture',EAL.load_asset(a))
    if nrm: t.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
    return t
# aucun nœud Custom/HLSL, aucun ObjectPosition : WorldPosition uniquement
wp=mk(unreal.MaterialExpressionWorldPosition,-1500,0)
# UV monde (plan XY) = WorldPosition.XY / TileCm
xy=mk(unreal.MaterialExpressionComponentMask,-1300,-100); xy.set_editor_property('r',True); xy.set_editor_property('g',True); C(wp,'',xy,'')
tile=sp('TileCm',200.0,-1300,0); uv=mk(unreal.MaterialExpressionDivide,-1100,-100); C(xy,'',uv,'A'); C(tile,'',uv,'B')
alb=tx('Albedo','/Engine/EngineResources/WhiteSquareTexture',-900,-150); C(uv,'',alb,'UVs')
tint=mk(unreal.MaterialExpressionVectorParameter,-900,50); tint.set_editor_property('parameter_name','Tint'); tint.set_editor_property('default_value',unreal.LinearColor(1,1,1,1))
col=mk(unreal.MaterialExpressionMultiply,-650,-100); C(alb,'RGB',col,'A'); C(tint,'',col,'B')
# bruit : WorldPosition.XY / 2500 -> Noise (grande echelle, zones de ~25 m)
zone=sp('ZoneScaleCm',2500.0,-1300,250)
inv=mk(unreal.MaterialExpressionDivide,-1100,200); C(xy,'',inv,'A'); C(zone,'',inv,'B')
nz=mk(unreal.MaterialExpressionNoise,-900,250); C(inv,'',nz,'Position')
nz.set_editor_property('scale',1.0); nz.set_editor_property('levels',3); nz.set_editor_property('output_min',0.0); nz.set_editor_property('output_max',1.0)
# couleur : multiplie par lerp(1-VarColor, 1+VarColor, bruit)
vc=sp('VarColor',0.15,-900,400); a=mk(unreal.MaterialExpressionConstant,-900,470); a.set_editor_property('r',1.0)
lo=mk(unreal.MaterialExpressionSubtract,-700,420); C(a,'',lo,'A'); C(vc,'',lo,'B')
hi=mk(unreal.MaterialExpressionAdd,-700,500); C(a,'',hi,'A'); C(vc,'',hi,'B')
lc=mk(unreal.MaterialExpressionLinearInterpolate,-500,450); C(lo,'',lc,'A'); C(hi,'',lc,'B'); C(nz,'',lc,'Alpha')
col2=mk(unreal.MaterialExpressionMultiply,-350,-50); C(col,'',col2,'A'); C(lc,'',col2,'B')
# saturation (1 = neutre)
st=sp('Saturation',1.0,-500,150); fr=mk(unreal.MaterialExpressionSubtract,-350,150); C(a,'',fr,'A'); C(st,'',fr,'B')
lk=mk(unreal.MaterialExpressionConstant3Vector,-180,70); lk.set_editor_property('constant',unreal.LinearColor(0.3,0.59,0.11,0))   # saturation sans noeud Desaturation (entree jamais reliee)
ld=mk(unreal.MaterialExpressionDotProduct,-60,70); C(col2,'',ld,'A'); C(lk,'',ld,'B')
l1=mk(unreal.MaterialExpressionConstant3Vector,-180,190); l1.set_editor_property('constant',unreal.LinearColor(1,1,1,0))
lg=mk(unreal.MaterialExpressionMultiply,60,70); C(ld,'',lg,'A'); C(l1,'',lg,'B')
des=mk(unreal.MaterialExpressionLinearInterpolate,180,-50); C(lg,'',des,'A'); C(col2,'',des,'B'); C(st,'',des,'Alpha')
L.connect_material_property(des,'',MP.MP_BASE_COLOR)
# rugosite : Roughness + (bruit-0.5)*2*VarRoughness
rb=sp('Roughness',0.7,-500,650); vr=sp('VarRoughness',0.12,-700,700)
h=mk(unreal.MaterialExpressionConstant,-700,760); h.set_editor_property('r',0.5)
d=mk(unreal.MaterialExpressionSubtract,-500,760); C(nz,'',d,'A'); C(h,'',d,'B')
d2=mk(unreal.MaterialExpressionMultiply,-350,760); C(d,'',d2,'A'); C(vr,'',d2,'B')
d3=mk(unreal.MaterialExpressionMultiply,-200,760); C(d2,'',d3,'A'); two=mk(unreal.MaterialExpressionConstant,-350,830); two.set_editor_property('r',2.0); C(two,'',d3,'B')
ra=mk(unreal.MaterialExpressionAdd,-50,700); C(rb,'',ra,'A'); C(d3,'',ra,'B')
rs=mk(unreal.MaterialExpressionSaturate,100,700); C(ra,'',rs,'')
L.connect_material_property(rs,'',MP.MP_ROUGHNESS)
m.set_editor_property('used_with_instanced_static_meshes',True)
L.recompile_material(m); EAL.save_loaded_asset(m)
unreal.log('LQM procedural ok')
