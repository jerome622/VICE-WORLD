import unreal, json, struct, colorsys
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
MP=unreal.MaterialProperty
def log(s): unreal.log("LQM "+str(s))

# ---------- textures
def imp(name,normal=False):
    t=unreal.AssetImportTask(); t.filename=ROOT+'_outils/tex/in/%s.png'%name; t.destination_path='/Game/Textures'; t.destination_name='T_'+name
    t.automated=True; t.save=True; t.replace_existing=True; AT.import_asset_tasks([t])
    tex=EAL.load_asset('/Game/Textures/T_'+name)
    if normal:
        tex.set_editor_property('compression_settings',unreal.TextureCompressionSettings.TC_NORMALMAP); tex.set_editor_property('srgb',False)
    tex.set_editor_property('filter',unreal.TextureFilter.TF_TRILINEAR)
    EAL.save_loaded_asset(tex); return tex
T={}
for n in ['asphalte','dalles','paves','sable','herbe','enduit','ardoise','terrecuite','roche','pierre','calcaire']:
    T[n]=imp(n); T[n+'_n']=imp(n+'_n',True)
T['eau_n']=imp('eau_n',True)

# ---------- helpers graphe
def mk(m,cls,x,y):
    e=L.create_material_expression(m,cls,x,y); return e
def link(a,b,inp='',out=''): L.connect_material_expressions(a,out,b,inp)

def new_material(path):
    if EAL.does_asset_exist(path):
        mm=EAL.load_asset(path); L.delete_all_material_expressions(mm); return mm
    d,n=path.rsplit('/',1)
    return AT.create_asset(n,d,unreal.Material,unreal.MaterialFactoryNew())

# ---------- M_LQ_Surface : projection mondiale triplanaire
m=new_material('/Game/Materials/M_LQ_Surface')
wp=mk(m,unreal.MaterialExpressionWorldPosition,-1800,0)
tile=mk(m,unreal.MaterialExpressionScalarParameter,-1800,200); tile.set_editor_property('parameter_name','TileCm'); tile.set_editor_property('default_value',400.0)
def mask(r,g,b,y):
    c=mk(m,unreal.MaterialExpressionComponentMask,-1500,y); c.set_editor_property('r',r);c.set_editor_property('g',g);c.set_editor_property('b',b);c.set_editor_property('a',False)
    link(wp,c); d=mk(m,unreal.MaterialExpressionDivide,-1300,y); link(c,d,'A'); link(tile,d,'B'); return d
uvz=mask(True,True,False,-200)   # plan XY (sol)
uvy=mask(True,False,True,0)      # plan XZ
uvx=mask(False,True,True,200)    # plan YZ
def samp(name,uv,x,y,normal=False):
    s=mk(m,unreal.MaterialExpressionTextureSampleParameter2D,x,y); s.set_editor_property('parameter_name',name)
    s.set_editor_property('texture',T['dalles_n'] if normal else T['dalles'])
    if normal: s.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
    link(uv,s,'UVs'); return s
Az=samp('Albedo',uvz,-1000,-250); Ay=samp('Albedo',uvy,-1000,0); Ax=samp('Albedo',uvx,-1000,250)
# les 3 echantillons partagent le meme parametre : on garde la meme texture par defaut
vn=mk(m,unreal.MaterialExpressionVertexNormalWS,-1500,500)
ab=mk(m,unreal.MaterialExpressionAbs,-1300,500); link(vn,ab)
pw=mk(m,unreal.MaterialExpressionPower,-1150,500); link(ab,pw,'Base'); ex=mk(m,unreal.MaterialExpressionConstant,-1300,640); ex.set_editor_property('r',6.0); link(ex,pw,'Exponent')
def comp(r,g,b,y):
    c=mk(m,unreal.MaterialExpressionComponentMask,-1000,y); c.set_editor_property('r',r);c.set_editor_property('g',g);c.set_editor_property('b',b);c.set_editor_property('a',False); link(pw,c); return c
wx=comp(True,False,False,480); wy=comp(False,True,False,560); wz=comp(False,False,True,640)
def mul(a,b,x,y):
    n=mk(m,unreal.MaterialExpressionMultiply,x,y); link(a,n,'A'); link(b,n,'B'); return n
def add(a,b,x,y):
    n=mk(m,unreal.MaterialExpressionAdd,x,y); link(a,n,'A'); link(b,n,'B'); return n
s1=add(wx,wy,-800,520); sum_=add(s1,wz,-650,560)
c1=mul(Az,wz,-700,-250); c2=mul(Ay,wy,-700,0); c3=mul(Ax,wx,-700,250)
cs=add(add(c1,c2,-550,-100),c3,-400,0)
dv=mk(m,unreal.MaterialExpressionDivide,-250,0); link(cs,dv,'A'); link(sum_,dv,'B')
tint=mk(m,unreal.MaterialExpressionVectorParameter,-250,-150); tint.set_editor_property('parameter_name','Tint'); tint.set_editor_property('default_value',unreal.LinearColor(1,1,1,1))
col=mul(dv,tint,-80,0); L.connect_material_property(col,'',MP.MP_BASE_COLOR)
rough=mk(m,unreal.MaterialExpressionScalarParameter,-80,150); rough.set_editor_property('parameter_name','Roughness'); rough.set_editor_property('default_value',0.85); L.connect_material_property(rough,'',MP.MP_ROUGHNESS)
# normale : plan XY seulement, attenuee par le poids du sol
Nz=samp('Normal',uvz,-1000,-450,True)
flat=mk(m,unreal.MaterialExpressionConstant3Vector,-700,-420); flat.set_editor_property('constant',unreal.LinearColor(0,0,1,1))
ns=mk(m,unreal.MaterialExpressionScalarParameter,-700,-340); ns.set_editor_property('parameter_name','NormalStrength'); ns.set_editor_property('default_value',1.0)
nl=mk(m,unreal.MaterialExpressionLinearInterpolate,-450,-420); link(flat,nl,'A'); link(Nz,nl,'B'); link(ns,nl,'Alpha')
L.connect_material_property(nl,'',MP.MP_NORMAL)
m.set_editor_property('used_with_instanced_static_meshes',True)
L.recompile_material(m); EAL.save_loaded_asset(m)

# ---------- instances
def inst(name,albedo,normal,tilecm,tint=(1,1,1),rough=0.85,ns=1.0):
    p='/Game/Materials/'+name
    mi=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(name,'/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
    mi.set_editor_property('parent',m)
    L.set_material_instance_texture_parameter_value(mi,'Albedo',T[albedo]); L.set_material_instance_texture_parameter_value(mi,'Normal',T[normal])
    L.set_material_instance_scalar_parameter_value(mi,'TileCm',tilecm); L.set_material_instance_scalar_parameter_value(mi,'Roughness',rough); L.set_material_instance_scalar_parameter_value(mi,'NormalStrength',ns)
    L.set_material_instance_vector_parameter_value(mi,'Tint',unreal.LinearColor(*tint,1))
    L.update_material_instance(mi); EAL.save_loaded_asset(mi); return mi
MI={
 'route':inst('MI_Route','asphalte','asphalte_n',300,(1.0,1.0,1.0),0.9,1.0),
 'dalles':inst('MI_Dalles','dalles','dalles_n',320,(1.0,0.97,0.92),0.8,1.0),
 'paves':inst('MI_Paves','paves','paves_n',260,(1.0,1.0,1.0),0.85,1.0),
 'sable':inst('MI_Sable','sable','sable_n',400,(1.0,0.95,0.85),0.95,0.8),
 'herbe':inst('MI_Herbe','herbe','herbe_n',200,(0.85,0.9,0.7),0.95,1.0),
 'fonte':inst('MI_Fonte','paves','paves_n',200,(0.06,0.06,0.07),0.5,0.4),
 'feuillage':inst('MI_Feuillage','herbe','herbe_n',120,(0.5,0.75,0.35),0.9,0.8),
 'ecorce':inst('MI_Ecorce','roche','roche_n',60,(0.45,0.38,0.3),0.9,1.0),
 'quai':inst('MI_PierreQuai','pierre','pierre_n',220,(1.0,0.97,0.92),0.88,1.0),
 'coping':inst('MI_Coping','calcaire','calcaire_n',160,(1.0,0.97,0.92),0.8,1.0),
 'terre':inst('MI_Terre','roche','roche_n',700,(0.8,0.75,0.7),0.95,1.0),
 'calcaire':inst('MI_Calcaire','calcaire','calcaire_n',260,(1.1,1.05,0.95),0.82,1.0),
}

# ---------- M_LQ_Mer
sea=new_material('/Game/Materials/M_LQ_Mer')
t=mk(sea,unreal.MaterialExpressionTime,-1400,0)
wps=mk(sea,unreal.MaterialExpressionWorldPosition,-1400,150)
wm=mk(sea,unreal.MaterialExpressionComponentMask,-1250,150); wm.set_editor_property('r',True);wm.set_editor_property('g',True);wm.set_editor_property('b',False);wm.set_editor_property('a',False); link(wps,wm)
def pan(scale,sx,sy,y):
    d=mk(sea,unreal.MaterialExpressionDivide,-1100,y); link(wm,d,'A'); k=mk(sea,unreal.MaterialExpressionConstant,-1250,y+60); k.set_editor_property('r',scale); link(k,d,'B')
    sp=mk(sea,unreal.MaterialExpressionConstant2Vector,-1100,y+120); sp.set_editor_property('r',sx); sp.set_editor_property('g',sy)
    tm=mk(sea,unreal.MaterialExpressionMultiply,-950,y+80); link(t,tm,'A'); link(sp,tm,'B')
    ad=mk(sea,unreal.MaterialExpressionAdd,-800,y); link(d,ad,'A'); link(tm,ad,'B')
    s=mk(sea,unreal.MaterialExpressionTextureSampleParameter2D,-620,y); s.set_editor_property('parameter_name','Eau%d'%y); s.set_editor_property('texture',T['eau_n']); s.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL); link(ad,s,'UVs'); return s
n1=pan(900,0.004,0.002,-300); n2=pan(260,-0.003,0.006,0)
nb=mk(sea,unreal.MaterialExpressionAdd,-400,-150); link(n1,nb,'A'); link(n2,nb,'B')
nrm=mk(sea,unreal.MaterialExpressionNormalize,-250,-150); link(nb,nrm)
L.connect_material_property(nrm,'',MP.MP_NORMAL)
fr=mk(sea,unreal.MaterialExpressionFresnel,-500,300); fr.set_editor_property('exponent',3.0)
deep=mk(sea,unreal.MaterialExpressionConstant3Vector,-500,400); deep.set_editor_property('constant',unreal.LinearColor(0.008,0.05,0.045,1))
shal=mk(sea,unreal.MaterialExpressionConstant3Vector,-500,480); shal.set_editor_property('constant',unreal.LinearColor(0.03,0.11,0.095,1))
lp=mk(sea,unreal.MaterialExpressionLinearInterpolate,-250,400); link(deep,lp,'A'); link(shal,lp,'B'); link(fr,lp,'Alpha')
L.connect_material_property(lp,'',MP.MP_BASE_COLOR)
r=mk(sea,unreal.MaterialExpressionConstant,-250,560); r.set_editor_property('r',0.07); L.connect_material_property(r,'',MP.MP_ROUGHNESS)
sp_=mk(sea,unreal.MaterialExpressionConstant,-250,620); sp_.set_editor_property('r',0.7); L.connect_material_property(sp_,'',MP.MP_SPECULAR)
L.recompile_material(sea); EAL.save_loaded_asset(sea)

# ---------- classification des emplacements (donnees des GLB sources)
def glb_mats(n):
    b=open(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/%s.glb'%n,'rb').read(); l=struct.unpack('<I',b[12:16])[0]
    return json.loads(b[20:20+l])['materials']
def kind(mat,mesh):
    pb=mat.get('pbrMetallicRoughness',{}); c=pb.get('baseColorFactor',[1,1,1])[:3]; tex='baseColorTexture' in pb
    rr=pb.get('roughnessFactor',1); mt=pb.get('metallicFactor',0)
    if mt>0.1 or rr<0.6: return None
    h,s,v=colorsys.rgb_to_hsv(*c); lum=.3*c[0]+.59*c[1]+.11*c[2]
    if mesh=='Voirie':
        return {1:'route',2:'dalles',3:'paves',4:'terre',5:'route',6:'dalles',7:'sable'}[int(mat['name'].split('_')[-1])]
    if not tex or 'baseColorFactor' not in pb: return None
    if c[1]>c[0] and c[1]>c[2]*1.05 and v<0.5: return 'herbe'
    if s<0.16:
        return 'route' if lum<0.22 else ('paves' if lum<0.5 else 'dalles')
    return None
changed={}
for mesh in ['Voirie','Abords','Acces']:
    sm=EAL.load_asset('/Game/SecteurTemoin/SM_'+mesh); gm=glb_mats(mesh)
    slots=sm.get_editor_property('static_materials'); cnt=0
    for i,s in enumerate(slots):
        name=s.material_slot_name
        orig=EAL.load_asset('/Game/SecteurTemoin/'+str(name))
        if orig: sm.set_material(i,orig)
        gmat=next((g for g in gm if g['name']==str(name)),None)
        if not gmat: continue
        k=kind(gmat,mesh)
        if k: sm.set_material(i,MI[k]); cnt+=1; log('%s %s -> %s'%(mesh,name,k))
    EAL.save_loaded_asset(sm); changed[mesh]=cnt
log(changed)
log('DONE')

# ---------- facades : enduit texture teinte avec la couleur d'origine du modele
def facade(mesh):
    sm=EAL.load_asset('/Game/SecteurTemoin/SM_'+mesh); gm=glb_mats(mesh); n=0
    for i,sl in enumerate(sm.get_editor_property('static_materials')):
        name=str(sl.material_slot_name); g=next((x for x in gm if x['name']==name),None)
        if not g: continue
        pb=g.get('pbrMetallicRoughness',{})
        if 'baseColorTexture' in pb or pb.get('roughnessFactor',1)<0.6 or pb.get('metallicFactor',0)>(0.3 if mesh=='Nausicaa' else 0.1): continue
        c=pb.get('baseColorFactor',[1,1,1])[:3]
        h,sa,v=colorsys.rgb_to_hsv(*c)
        if mesh=='Nausicaa' and sa<0.45 and v<0.75 and pb.get('roughnessFactor',1)>=0.7:
            # bardage sombre -> pierre calcaire beige clair (reference approuvee)
            mi=inst('MI_F_'+name,'calcaire','calcaire_n',260,(1.1,1.05,0.95),0.82,1.0)
        else:
            mi=inst('MI_F_'+name,'enduit','enduit_n',260,tuple(min(1.6,x*1.0) for x in c),0.88,0.9)
        sm.set_material(i,mi); n+=1
    EAL.save_loaded_asset(sm); log('facade %s %d'%(mesh,n))
for mesh in ['Nausicaa','BatiProche']: facade(mesh)
log('DONE2')
