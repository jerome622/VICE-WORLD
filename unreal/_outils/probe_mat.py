import unreal
for n in ('Chalutier_Boulogne','Beffroi','Chateau_Musee','Basilique_NotreDame'):
    m=unreal.EditorAssetLibrary.load_asset('/Game/Meshes/Tripo/M_Tripo_'+n)
    unreal.log_warning('LQM mat %s textures=%s'%(n,[t.get_name() for t in unreal.MaterialEditingLibrary.get_used_textures(m)]))
