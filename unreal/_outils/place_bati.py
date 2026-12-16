import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
master=EAL.load_asset('/Game/Materials/M_LQ_Surface')
def lin(h): return tuple((int(h[i:i+2],16)/255.)**2.2 for i in (1,3,5))
def mi(name,alb,nrm,tile,col,gain,rough):
    p='/Game/Materials/'+name
    m=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(name,'/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
    m.set_editor_property('parent',master)
    L.set_material_instance_texture_parameter_value(m,'Albedo',EAL.load_asset('/Game/Textures/T_'+alb)); L.set_material_instance_texture_parameter_value(m,'Normal',EAL.load_asset('/Game/Textures/T_'+nrm))
    L.set_material_instance_scalar_parameter_value(m,'TileCm',tile); L.set_material_instance_scalar_parameter_value(m,'Roughness',rough); L.set_material_instance_scalar_parameter_value(m,'NormalStrength',0.8)
    L.set_material_instance_vector_parameter_value(m,'Tint',unreal.LinearColor(*[c*gain for c in col],1))
    L.update_material_instance(m); EAL.save_loaded_asset(m); return m
M={}
fm=EAL.load_asset('/Game/Materials/M_LQ_Facade')
for k,c in enumerate(['#eadcc5','#d7d5cd','#c2947e','#e4d1ba','#dbd9c7']):
    nm='MI_B_F%d'%k; p='/Game/Materials/'+nm
    x=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(nm,'/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
    x.set_editor_property('parent',fm); L.set_material_instance_vector_parameter_value(x,'Tint',unreal.LinearColor(*[v*1.25 for v in lin(c)],1)); L.update_material_instance(x); EAL.save_loaded_asset(x); M['F%d'%k]=x
for k,c in enumerate(['#636d70','#5a676d','#74665f','#766d66','#697478']): M['R%d'%k]=mi('MI_B_R%d'%k,'ardoise','ardoise_n',160,tuple(min(1.0,v*3.5+0.35) for v in lin(c)),1.0,0.6)
M['RT']=mi('MI_B_RT','terrecuite','terrecuite_n',140,(1.0,0.95,0.9),1.0,0.75)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
if EAL.does_directory_exist('/Game/Bati'): EAL.delete_directory('/Game/Bati')
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
import glob,os
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    lb=a.get_actor_label()
    if lb.startswith('Bati_Reel'): eas.destroy_actor(a)
    elif lb.startswith('Bâti —'):
        a.set_actor_hidden_in_game(True); a.set_actor_enable_collision(False); a.set_editor_property('hidden',True)
pr=unreal.ImportAssetParameters(); pr.is_automated=True
nb=0
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/BatiReel_*.glb')):
    res=mgr.import_asset('/Game/Bati/',unreal.InterchangeManager.create_source_data(f),pr)
    sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
    for i,s_ in enumerate(sm.static_materials):
        n=str(s_.material_slot_name)
        if n in M: sm.set_material(i,M[n])
    sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    EAL.save_loaded_asset(sm)
    act=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); act.set_actor_label('Bati_Reel_%d'%nb)
    act.static_mesh_component.set_static_mesh(sm); nb+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM bati ok %d blocs"%nb)

# ---------- sol et rues hors paysage (VilleSol.glb)
if EAL.does_directory_exist('/Game/VilleSol'): EAL.delete_directory('/Game/VilleSol')
sd2=unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/VilleSol.glb')
res2=mgr.import_asset('/Game/VilleSol/',sd2,pr)
sm2=[a for a in res2 if isinstance(a,unreal.StaticMesh)][0]
MS={'sol':'MI_Dalles','herbe':'MI_Herbe','sable':'MI_Sable','place':'MI_Dalles','route':'MI_Route','trottoir':'MI_Dalles'}
for i,s in enumerate(sm2.static_materials):
    n=str(s.material_slot_name)
    if n in MS: sm2.set_material(i,EAL.load_asset('/Game/Materials/'+MS[n]))
sm2.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
EAL.save_loaded_asset(sm2)
for a in eas.get_all_level_actors():
    if a.get_actor_label()=='Ville_Sol': eas.destroy_actor(a)
act2=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); act2.set_actor_label('Ville_Sol'); act2.static_mesh_component.set_static_mesh(sm2)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM ville ok %s"%[str(s.material_slot_name) for s in sm2.static_materials])
