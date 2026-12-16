import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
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
M={k:EAL.load_asset('/Game/Materials/MI_B_'+k) for k in ['F0','F1','F2','F3','F4','R0','R1','R2','R3','R4','RT']}
M0=dict(M)
def mk(name,src,tint,tex=None,world=False):
    p='/Game/Materials/'+name
    if EAL.does_asset_exist(p): EAL.delete_asset(p)
    EAL.duplicate_asset('/Game/Materials/'+src,p); m=EAL.load_asset(p)
    L.set_material_instance_vector_parameter_value(m,'Tint',unreal.LinearColor(*tint))
    if tex:
        L.set_material_instance_texture_parameter_value(m,'Albedo',EAL.load_asset('/Game/Textures/'+tex) or EAL.load_asset(tex))
    if world:
        L.set_material_instance_scalar_parameter_value(m,'WorldAligned',1.0); L.set_material_instance_scalar_parameter_value(m,'WorldTileCm',220.0)
    L.update_material_instance(m); EAL.save_loaded_asset(m); return m
M['CO']=mk('MI_B_Corniche','MI_Naus_Pierre_Stylise',(1.25,1.22,1.12,1),world=True)
M['SO']=M['CO']
M['PO']=mk('MI_B_Porte','MI_Naus_Pierre_Stylise',(0.12,0.26,0.20,1),world=True)
M['VT']=EAL.load_asset('/Game/Materials/MI_Metal_Anthracite')
tuile=mk('MI_B_Tuile','MI_B_RT',(1.0,0.55,0.36,1))
for k in ('R1','R3','RT'): M[k]=tuile
for k in ('R2','R4'): M[k]=M['R0']
for f in sorted(glob.glob(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/BatiReel_*.glb')):
    res=mgr.import_asset('/Game/Bati/',unreal.InterchangeManager.create_source_data(f),pr)
    sm=[a for a in res if isinstance(a,unreal.StaticMesh)][0]
    for i,s_ in enumerate(sm.static_materials):
        n=str(s_.material_slot_name)
        if n in M: sm.set_material(i,M[n])
    sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    ns=sm.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',True); sm.set_editor_property('nanite_settings',ns); EAL.save_loaded_asset(sm)
    act=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); act.set_actor_label('Bati_Reel_%d'%nb)
    act.static_mesh_component.set_static_mesh(sm); nb+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log('LQM bati reimporte %d'%nb)
