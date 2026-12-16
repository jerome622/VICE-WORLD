import unreal
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
def mk(m,c,x,y): return L.create_material_expression(m,c,x,y)
def link(a,b,i=''): L.connect_material_expressions(a,'',b,i)
path='/Game/Materials/M_LQ_Terrain'
m=EAL.load_asset(path) if EAL.does_asset_exist(path) else AT.create_asset('M_LQ_Terrain','/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
L.delete_all_material_expressions(m)
wp=mk(m,unreal.MaterialExpressionWorldPosition,-1600,0)
xy=mk(m,unreal.MaterialExpressionComponentMask,-1450,0); xy.set_editor_property('r',True);xy.set_editor_property('g',True);xy.set_editor_property('b',False);xy.set_editor_property('a',False); link(wp,xy)
zz=mk(m,unreal.MaterialExpressionComponentMask,-1450,200); zz.set_editor_property('r',False);zz.set_editor_property('g',False);zz.set_editor_property('b',True);zz.set_editor_property('a',False); link(wp,zz)
def tex(name,scale,y):
    d=mk(m,unreal.MaterialExpressionDivide,-1250,y); link(xy,d,'A'); k=mk(m,unreal.MaterialExpressionConstant,-1350,y+70); k.set_editor_property('r',scale); link(k,d,'B')
    s=mk(m,unreal.MaterialExpressionTextureSample,-1050,y); s.set_editor_property('texture',EAL.load_asset('/Game/Textures/T_'+name)); link(d,s,'UVs'); return s
def tint(src,rgb,y):
    c=mk(m,unreal.MaterialExpressionConstant3Vector,-850,y+80); c.set_editor_property('constant',unreal.LinearColor(*rgb,1))
    mu=mk(m,unreal.MaterialExpressionMultiply,-700,y); link(src,mu,'A'); link(c,mu,'B'); return mu
grass=tint(tex('herbe',200,-200),(0.85,0.9,0.7),-200); rock=tint(tex('roche',700,0),(0.85,0.8,0.75),0); sand=tint(tex('sable',400,200),(1.0,0.95,0.85),200)
nz=mk(m,unreal.MaterialExpressionVertexNormalWS,-1600,450)
nzz=mk(m,unreal.MaterialExpressionComponentMask,-1450,450); nzz.set_editor_property('r',False);nzz.set_editor_property('g',False);nzz.set_editor_property('b',True);nzz.set_editor_property('a',False); link(nz,nzz)
def ramp(src,sub,mulv,y):
    a=mk(m,unreal.MaterialExpressionSubtract,-1300,y); link(src,a,'A'); k=mk(m,unreal.MaterialExpressionConstant,-1400,y+60); k.set_editor_property('r',sub); link(k,a,'B')
    b=mk(m,unreal.MaterialExpressionMultiply,-1150,y); link(a,b,'A'); k2=mk(m,unreal.MaterialExpressionConstant,-1250,y+60); k2.set_editor_property('r',mulv); link(k2,b,'B')
    c=mk(m,unreal.MaterialExpressionSaturate,-1000,y); link(b,c); return c
wslope=ramp(nzz,0.80,6.0,450)       # 0 sur pente raide -> roche, 1 a plat -> herbe
wlow=ramp(zz,100.0,1.0/150.0,650)   # 0 pres du niveau de la mer -> sable
l1=mk(m,unreal.MaterialExpressionLinearInterpolate,-500,0); link(rock,l1,'A'); link(grass,l1,'B'); link(wslope,l1,'Alpha')
l2=mk(m,unreal.MaterialExpressionLinearInterpolate,-300,0); link(sand,l2,'A'); link(l1,l2,'B'); link(wlow,l2,'Alpha')
L.connect_material_property(l2,'',MP.MP_BASE_COLOR)
r=mk(m,unreal.MaterialExpressionConstant,-300,200); r.set_editor_property('r',0.94); L.connect_material_property(r,'',MP.MP_ROUGHNESS)
L.recompile_material(m); EAL.save_loaded_asset(m)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    if isinstance(a,unreal.Landscape): a.set_editor_property('landscape_material',m); unreal.log("LQM landscape terrain set")
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM terrain ok")
