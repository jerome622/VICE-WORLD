import unreal
EAL=unreal.EditorAssetLibrary
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    if a.get_actor_label()=='Mer_Manche': eas.destroy_actor(a)
    if isinstance(a,unreal.Landscape):
        a.set_editor_property('landscape_material',EAL.load_asset('/Game/Materials/MI_Terre'))
        unreal.log("LQM landscape material set")
sea=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(0,0,-115))
sea.set_actor_label('Mer_Manche')
c=sea.static_mesh_component
c.set_static_mesh(EAL.load_asset('/Engine/BasicShapes/Plane'))
c.set_material(0,EAL.load_asset('/Game/Materials/M_LQ_Mer'))
sea.set_actor_scale3d(unreal.Vector(4000,4000,1))
c.set_collision_enabled(unreal.CollisionEnabled.NO_COLLISION)
c.set_editor_property('cast_shadow',False)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log("LQM sea ok")
