import unreal,math,json
exec(''.join(open('C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/_outils/place_cams.py',encoding='utf-8').readlines()[:23]))   # ROOT,J,eas,W,acts,IGN,ground
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary; AT=unreal.AssetToolsHelpers.get_asset_tools()
log=lambda s:unreal.log('LQM '+s)
byl={a.get_actor_label():a for a in acts}
# 1) metal anthracite (lampadaires, bornes)
p='/Game/Materials/MI_Metal_Anthracite'
mi=EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset('MI_Metal_Anthracite','/Game/Materials',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew())
mi.set_editor_property('parent',EAL.load_asset('/Game/Materials/M_LQ_Stylise'))
L.set_material_instance_vector_parameter_value(mi,'Tint',unreal.LinearColor(0.10,0.10,0.11,1))
L.set_material_instance_scalar_parameter_value(mi,'Metallic',0.7); L.set_material_instance_scalar_parameter_value(mi,'RoughnessScale',0.35); L.set_material_instance_scalar_parameter_value(mi,'RoughnessOffset',0.0)
L.set_material_instance_scalar_parameter_value(mi,'Saturation',0.0); L.set_material_instance_scalar_parameter_value(mi,'RoughNoise',0.0)
EAL.save_loaded_asset(mi)
for n in ('PCG_Lampadaires','PCG_Lampadaires_bras','PCG_Bornes'):
    a=byl.get(n)
    if a:
        for c in a.get_components_by_class(unreal.StaticMeshComponent): c.set_material(0,mi)
        a.set_actor_hidden_in_game(False)
log('metal anthracite applique')
# 2) vegetation sur le parvis : rayon 25 m autour du PlayerStart
ps=[a for a in acts if isinstance(a,unreal.PlayerStart)][0].get_actor_location(); tot=0
for n in ('PCG_Herbe','PCG_Arbustes_0','PCG_Arbustes_1'):
    a=byl.get(n)
    if not a: continue
    for c in a.get_components_by_class(unreal.HierarchicalInstancedStaticMeshComponent):
        idx=[i for i in range(c.get_instance_count()) if math.hypot(c.get_instance_transform(i,True).translation.x-ps.x,c.get_instance_transform(i,True).translation.y-ps.y)<2500]
        if idx: c.remove_instances(idx); tot+=len(idx)
log('vegetation retiree du parvis: %d'%tot)
# 3) Nanite sur batiments et bordures
nn=0
for f in ('/Game/Bati','/Game/Bordures','/Game/BatiReel'):
    if not EAL.does_directory_exist(f): continue
    for pth in EAL.list_assets(f,recursive=True,include_folder=False):
        m=EAL.load_asset(pth)
        if isinstance(m,unreal.StaticMesh):
            ns=m.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',True); m.set_editor_property('nanite_settings',ns); EAL.save_loaded_asset(m); nn+=1
log('nanite active sur %d meshs'%nn)
# 4) marquages : mesure du decalage reel avec la chaussee
dl=[]
for a in acts:
    if not a.get_actor_label().startswith('Marquages_'): continue
    c=a.get_component_by_class(unreal.StaticMeshComponent)
    V=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(c.static_mesh,0,0)[0]
    for k in range(0,len(V),max(1,len(V)//6)):
        g=ground(V[k].x,V[k].y)
        if g is not None: dl.append((V[k].z+a.get_actor_location().z)-g)
dl.sort(); log('marquages: ecart vertex-sol (uu) n=%d min=%.1f med=%.1f max=%.1f'%(len(dl),dl[0],dl[len(dl)//2],dl[-1]) if dl else 'marquages: aucune mesure')
# 5) audit Z des props
for n in ('PCG_Voitures_garees','PCG_Lampadaires','PCG_Bornes'):
    a=byl.get(n)
    if not a: continue
    c=a.get_components_by_class(unreal.HierarchicalInstancedStaticMeshComponent)[0]; bad=0; ds=[]
    for i in range(c.get_instance_count()):
        t=c.get_instance_transform(i,True).translation; g=ground(t.x,t.y)
        if g is None: continue
        ds.append(t.z-g)
    ds.sort(); log('%s: %d inst, hidden=%s, z-sol min=%.1f med=%.1f max=%.1f'%(n,c.get_instance_count(),a.is_hidden_ed() if hasattr(a,'is_hidden_ed') else '?',ds[0],ds[len(ds)//2],ds[-1]))
mer=[a for a in acts if a.get_actor_label().startswith('Mer_')]
for a in mer: log('mer %s z=%.1f'%(a.get_actor_label(),a.get_actor_location().z))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
log('fix_all ok')
