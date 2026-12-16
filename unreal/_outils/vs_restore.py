import unreal
EAL=unreal.EditorAssetLibrary
ld=lambda n: EAL.load_asset('/Game/Materials/'+n)
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label()
    if l=='Ville_Sol':
        sm=a.static_mesh_component.static_mesh; sm.set_material(3,ld('MI_Asphalte_Stylise')); EAL.save_loaded_asset(sm)
    if l.startswith('Voirie'):
        sm=a.static_mesh_component.static_mesh
        sm.set_material(1,ld('MI_Beton_Trottoir')); sm.set_material(2,ld('MI_Paves')); sm.set_material(5,ld('MI_Beton_Trottoir')); EAL.save_loaded_asset(sm)
print('LQM restored')
