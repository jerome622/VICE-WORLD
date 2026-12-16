import unreal
for n in ('Chalutier_Boulogne','Basilique_NotreDame_Boulogne'):
    t=unreal.EditorAssetLibrary.load_asset('/Game/Meshes/Tripo/%s_basecolor'%n)
    x=unreal.AssetExportTask(); x.object=t; x.filename='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/_outils/tex_%s.png'%n; x.automated=True; x.replace_identical=True; x.exporter=unreal.TextureExporterPNG()
    unreal.Exporter.run_asset_export_task(x)
