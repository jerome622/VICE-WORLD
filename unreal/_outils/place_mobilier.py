import unreal,glob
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
M={'fonte':mi('MI_Mob_Fonte','asphalte','asphalte_n',60,lin('#2b2d30'),1.0,0.5),
   'abri_metal':mi('MI_Mob_Abri','asphalte','asphalte_n',60,lin('#3a4a52'),1.0,0.45),
   'abri_verre':mi('MI_Mob_Verre','enduit','enduit_n',200,lin('#9fb8c2'),0.8,0.15),
   'bois':mi('MI_Mob_Bois','ecorce','ecorce_n',60,lin('#8a5a30'),1.6,0.8),
   'blanc':mi('MI_Mob_Marquage','enduit','enduit_n',200,lin('#f2f2ee'),1.4,0.9),
   'tronc':mi('MI_Mob_Tronc','ecorce','ecorce_n',80,lin('#6b5a48'),1.4,0.9),
   'feuillage':mi('MI_Mob_Feuillage','herbe','herbe_n',150,lin('#4f7a3a'),1.2,0.85)}
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
if EAL.does_directory_exist('/Game/Mobilier'): EAL.delete_directory('/Game/Mobilier')
mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Mobilier_Reel'): eas.destroy_actor(a)
pr=unreal.ImportAssetParameters(); pr.is_automated=True
nb=0
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/Mobilier_*.glb')):
    res=mgr.import_asset('/Game/Mobilier/',unreal.InterchangeManager.create_source_data(f),pr)
    sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
    for i,s_ in enumerate(sm.static_materials):
        n=str(s_.material_slot_name)
        if n in M: sm.set_material(i,M[n])
    sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    EAL.save_loaded_asset(sm)
    act=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); act.set_actor_label('Mobilier_Reel_%d'%nb)
    act.static_mesh_component.set_static_mesh(sm); nb+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM mobilier ok %d blocs"%nb)
