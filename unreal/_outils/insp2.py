import unreal
L=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
seen=set()
def desc(m):
    if m is None: return 'None'
    s=m.get_path_name()
    if isinstance(m,unreal.MaterialInstanceConstant):
        v=[(p,'%.2f,%.2f,%.2f'%(c.r,c.g,c.b)) for p in L.get_vector_parameter_names(m) for c in [L.get_material_instance_vector_parameter_value(m,p)] if p in('Tint','Albedo','Color')]
        t=[(p,(L.get_material_instance_texture_parameter_value(m,p).get_name() if L.get_material_instance_texture_parameter_value(m,p) else None)) for p in L.get_texture_parameter_names(m)]
        return '%s parent=%s vec=%s tex=%s'%(s.split('.')[-1],m.parent.get_name() if m.parent else None,v,t)
    return s.split('.')[-1]+' (materiau)'
for a in eas.get_all_level_actors():
    n=a.get_actor_label()
    if not any(k in n for k in('Acces','Voirie','Ville','Naus','Sol')): continue
    c=a.get_component_by_class(unreal.StaticMeshComponent)
    if not c or not c.static_mesh: continue
    for i,sl in enumerate(c.static_mesh.static_materials):
        m=c.get_material(i); key=(n,i)
        unreal.log('LQM I %s[%d] %s -> %s'%(n,i,sl.material_slot_name,desc(m)))
