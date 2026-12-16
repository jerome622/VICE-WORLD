import unreal
EAL=unreal.EditorAssetLibrary
inv=EAL.load_asset('/Game/Materials/M_Invisible')
asf=EAL.load_asset('/Game/Materials/MI_Asphalte_Stylise') or [m for m in [unreal.EditorAssetLibrary.find_asset_data('/Game/Materials')]][0]
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    if l=='Ville_Sol':
        sm=a.static_mesh_component.static_mesh; sm.set_material(3,sm.get_material(4)); EAL.save_loaded_asset(sm); print('LQM vs3 restored',sm.get_material(3).get_name())
    if l.startswith('Voirie'):
        sm=a.static_mesh_component.static_mesh; sm.set_material(2,sm.get_material(3)); sm.set_material(1,inv); sm.set_material(5,inv); EAL.save_loaded_asset(sm); print('LQM voirie 1,5 hidden')
