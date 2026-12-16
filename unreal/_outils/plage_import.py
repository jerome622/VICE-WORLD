import unreal
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
L=unreal.MaterialEditingLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools(); EAL=unreal.EditorAssetLibrary
mgr=unreal.InterchangeManager.get_interchange_manager_scripted(); eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
sable=EAL.load_asset('/Game/Materials/MI_Sable')
p='/Game/Materials/MI_Sable_Humide'
h=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset('MI_Sable_Humide','/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
h.set_editor_property('parent',sable)
L.set_material_instance_vector_parameter_value(h,'Tint',unreal.LinearColor(0.62,0.54,0.44,1))
for k,v in (('RoughnessScale',0.35),('RoughnessOffset',-0.15)):
    try: L.set_material_instance_scalar_parameter_value(h,k,v)
    except Exception as e: pass
L.update_material_instance(h); EAL.save_loaded_asset(h)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l=='Plage_Pente': eas.destroy_actor(a)
    if l.startswith('Abords'):
        sm=a.static_mesh_component.static_mesh; sm.set_material(0,EAL.load_asset('/Game/Materials/MI_Sable')); EAL.save_loaded_asset(sm)
if EAL.does_directory_exist('/Game/PlagePente'): EAL.delete_directory('/Game/PlagePente')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
r=mgr.import_asset('/Game/PlagePente/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/PlagePente.glb'),pr)
sm=[x for x in r if isinstance(x,unreal.StaticMesh)][0]
M={'sable':sable,'humide':h}
for i,s in enumerate(sm.static_materials):
    m=M.get(str(s.material_slot_name))
    if m: sm.set_material(i,m)
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
EAL.save_loaded_asset(sm)
a=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,0)); a.set_actor_label('Plage_Pente'); a.static_mesh_component.set_static_mesh(sm)
# voitures : +6 cm (roues enfoncees)
n=0
for a in eas.get_all_level_actors():
    if a.get_actor_label()=='PCG_Voitures_garees':
        for c in a.get_components_by_class(unreal.InstancedStaticMeshComponent):
            for i in range(c.get_instance_count()):
                t=c.get_instance_transform(i,True); t.translation=unreal.Vector(t.translation.x,t.translation.y,t.translation.z+0.0)
                c.update_instance_transform(i,t,True,False,True); n+=1
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
print('LQM plage ok',[(str(s.material_slot_name)) for s in sm.static_materials],'voitures',n)
