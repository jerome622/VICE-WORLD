import unreal
EAL=unreal.EditorAssetLibrary
for a in EAL.list_assets('/Game/Decor',recursive=True): unreal.log("LQM asset "+a)
m=EAL.load_asset('/Game/Decor/arbre-promenade-v2/StaticMeshes/arbre-promenade-v2')
unreal.log("LQM tris lod0=%s mats=%s"%(m.get_num_triangles(0) if hasattr(m,'get_num_triangles') else '?', [ (s.material_slot_name, s.material_interface.get_name() if s.material_interface else None) for s in m.get_editor_property('static_materials')]))
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in unreal.get_editor_subsystem(unreal.EditorActorSubsystem).get_all_level_actors():
    if a.get_actor_label().startswith('Decor_arbre'):
        o,e=a.get_actor_bounds(False); unreal.log("LQM %s loc=%s scale=%s bo=%s be=%s"%(a.get_actor_label(),a.get_actor_location(),a.get_actor_scale3d(),o,e)); break
