# Un materiau PBR par mesh Tripo (les tripo_mat_* generes par l'import se partagent le meme nom entre 3 modeles) + log des bornes (cm).
# Usage : UnrealEditor-Cmd.exe LesQuais.uproject -ExecutePythonScript=<abs>/mat_tripo_monu.py -unattended -nullrhi -stdout
import unreal
D='/Game/Meshes/Tripo/'; EAL=unreal.EditorAssetLibrary; L=unreal.MaterialEditingLibrary
for nom,tex in (('SM_Basilique_NotreDame','Basilique_NotreDame_Boulogne'),('SM_Beffroi','Beffroi_Boulogne'),('SM_Chateau_Musee','Chateau_Musee_Boulogne'),('SM_Chalutier_Boulogne','Chalutier_Boulogne')):
    sm=EAL.load_asset(D+nom); mn='M_Tripo_'+nom[3:]
    if EAL.does_asset_exist(D+mn): EAL.delete_asset(D+mn)
    m=unreal.AssetToolsHelpers.get_asset_tools().create_asset(mn,D.rstrip('/'),unreal.Material,unreal.MaterialFactoryNew())
    def T(suf,prop,y,normal=False):
        t=EAL.load_asset(D+tex+'_'+suf)
        if not t: unreal.log_warning('LQM texture absente %s_%s'%(tex,suf)); return
        n=L.create_material_expression(m,unreal.MaterialExpressionTextureSample,-400,y); n.set_editor_property('texture',t)
        if normal: n.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
        # roughness Tripo importee en sRGB : l'echantillonneur doit rester Color
        L.connect_material_property(n,'RGB' if prop!=unreal.MaterialProperty.MP_METALLIC and prop!=unreal.MaterialProperty.MP_ROUGHNESS else 'R',prop)
    T('basecolor',unreal.MaterialProperty.MP_BASE_COLOR,0); T('normal',unreal.MaterialProperty.MP_NORMAL,250,True)
    T('roughness',unreal.MaterialProperty.MP_ROUGHNESS,500)  # metallic Tripo ignore : pierre et coque peinte ne sont pas metalliques (rendu anthracite sinon)
    L.recompile_material(m); EAL.save_loaded_asset(m)
    for i in range(len(sm.static_materials)): sm.set_material(i,m)
    EAL.save_loaded_asset(sm); b=sm.get_bounds()
    unreal.log_warning('LQM bornes %s origin=(%.0f,%.0f,%.0f) ext=(%.0f,%.0f,%.0f) slots=%d'%(nom,b.origin.x,b.origin.y,b.origin.z,b.box_extent.x,b.box_extent.y,b.box_extent.z,len(sm.static_materials)))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
