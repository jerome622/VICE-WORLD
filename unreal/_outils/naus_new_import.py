import unreal,glob
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary; MP=unreal.MaterialProperty
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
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
mur=mi('MI_Naus_Mur','enduit','enduit_n',(0.80,0.81,0.81),0.04,0.4,0.7,tile=0.25)
dalle=mi('MI_Naus_Dalle','T_dalles','T_dalles_n',(0.74,0.74,0.73),0.06,0.55,0.65,walign=1.0,wtile=100.0)
marche=mi('MI_Naus_Marche','T_dalles','T_dalles_n',(0.80,0.80,0.79),0.06,0.55,0.65,walign=1.0,wtile=100.0)
hall=mi('MI_Naus_Hall',None,None,(0.03,0.035,0.04),0.0,0.0,0.5,walign=1.0,wtile=100.0)
auv=mi('MI_Naus_Auvent',None,None,(0.78,0.78,0.76),0.0,0.0,0.5,walign=1.0,wtile=100.0)
MAT={'toit_blanc':EAL.load_asset('/Game/Materials/MI_Naus_Toit'),'toit_ardoise':EAL.load_asset('/Game/Materials/MI_Naus_Ardoise'),'mur_pierre':mur,'vitrage':EAL.load_asset('/Game/Materials/M_LQ_Verre'),
 'dalle_parvis':dalle,'marche':marche,'hall_sombre':hall,'auvent':auv,'cadre':EAL.load_asset('/Game/Materials/MI_Metal_Anthracite'),'rambarde':EAL.load_asset('/Game/Materials/MI_Metal_Anthracite')}
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
# esplanade : pierre calcaire gris clair neutre (la texture T_dalles est tres orangee -> desaturation)
for nm,tt in (('MI_Naus_Pierre_Stylise',(0.78,0.78,0.76)),('MI_Beton_Trottoir',(0.70,0.70,0.68))):
    q=EAL.load_asset('/Game/Materials/'+nm); L.set_material_instance_scalar_parameter_value(q,'Saturation',0.08)
    L.set_material_instance_vector_parameter_value(q,'Tint',unreal.LinearColor(*tt,1)); L.update_material_instance(q); EAL.save_loaded_asset(q)
for nm in ('MI_Naus_Toit',):  # toit : beton blanc-gris clair
    q=EAL.load_asset('/Game/Materials/'+nm); L.set_material_instance_scalar_parameter_value(q,'Saturation',0.05)
    L.set_material_instance_vector_parameter_value(q,'Tint',unreal.LinearColor(0.86,0.87,0.87,1)); L.update_material_instance(q); EAL.save_loaded_asset(q)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
# toit blanc : motif x6 plus grand (moins quadrille), applique une seule fois
_t=EAL.load_asset('/Game/Materials/MI_Naus_Toit'); _v=L.get_material_instance_scalar_parameter_value(_t,'Tiling'); unreal.log('LQM toit tiling avant %s'%_v)
if _v>0.2: L.set_material_instance_scalar_parameter_value(_t,'Tiling',_v/6.0); L.update_material_instance(_t); EAL.save_loaded_asset(_t)
for a_ in unreal.EditorLevelLibrary.get_all_level_actors():
    if a_.get_actor_label().startswith('Abords'):
        _sm=a_.static_mesh_component.static_mesh
        for i_,n_ in ((16,'M_Abords_17'),(17,'M_Abords_18')): _sm.set_material(i_,EAL.load_asset('/Game/SecteurTemoin/'+n_))
        EAL.save_loaded_asset(_sm)

rm=0
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if n.startswith(('Nausicaa','Naus_Details','Naus_Neuf')): eas.destroy_actor(a); rm+=1
    elif n.startswith('Acc'): eas.destroy_actor(a); rm+=1
if EAL.does_directory_exist('/Game/NausNew'): EAL.delete_directory('/Game/NausNew')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
r=mgr.import_asset('/Game/NausNew/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/NausNew.glb'),pr)
sm=[x for x in r if isinstance(x,unreal.StaticMesh)][0]
for i,s in enumerate(sm.static_materials):
    m=MAT.get(str(s.material_slot_name))
    if m: sm.set_material(i,m)
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
ns=sm.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',False); sm.set_editor_property('nanite_settings',ns)
EAL.save_loaded_asset(sm)
a=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); a.set_actor_label('Naus_Neuf'); a.static_mesh_component.set_static_mesh(sm)
a.set_editor_property('tags',[unreal.Name('LQ_NoSafe')])
# PlayerStart a plat sur le parvis (dalle a 10.45 m), 42 m devant l'entree
import math
Yw=1.195; O=(math.sin(Yw),math.cos(Yw)); ps=[x for x in eas.get_all_level_actors() if isinstance(x,unreal.PlayerStart)]
if ps: ps[0].set_actor_location(unreal.Vector(2770+O[0]*4200,-2015+O[1]*4200,1045+100),False,False)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM naus neuf ok supprimes=%d slots=%s'%(rm,[str(s.material_slot_name) for s in sm.static_materials]))
