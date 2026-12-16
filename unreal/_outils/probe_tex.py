import unreal
EAL=unreal.EditorAssetLibrary
for n in ('Chalutier_Boulogne','Basilique_NotreDame_Boulogne'):
    for s in ('basecolor','normal','roughness','metallic'):
        t=EAL.load_asset('/Game/Meshes/Tripo/%s_%s'%(n,s))
        unreal.log_warning('LQM tex %s_%s %s %dx%d srgb=%s comp=%s'%(n,s,t.get_class().get_name(),t.blueprint_get_size_x(),t.blueprint_get_size_y(),t.get_editor_property('srgb'),t.get_editor_property('compression_settings')))

unreal.log_warning('LQM mat %s'%[str(e.get_class().get_name()) for e in unreal.MaterialEditingLibrary.get_used_textures(m)] if False else 'LQM textures utilisees %s'%[t.get_name() for t in unreal.MaterialEditingLibrary.get_used_textures(m)])
