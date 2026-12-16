import unreal
EAL=unreal.EditorAssetLibrary
mat=EAL.load_asset('/Game/Materials/MI_Beton_Trottoir')   # monde-aligne : les bordures n'ont pas d'UV (l'ancienne MI ne lisait qu'un texel -> noir)
n=0
for p in EAL.list_assets('/Game/Bordures',recursive=True,include_folder=False):
    sm=EAL.load_asset(p)
    if isinstance(sm,unreal.StaticMesh):
        for i in range(len(sm.static_materials)): sm.set_material(i,mat)
        EAL.save_loaded_asset(sm); n+=1
unreal.log('LQM kerb ok %d'%n)
