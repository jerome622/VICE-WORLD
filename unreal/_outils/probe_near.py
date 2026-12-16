import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
ue=lambda x,z:(100*x-6800,100*z+11300)
for nm,(x,z),r in (('chateau',(1650.2,375.0),5500),('beffroi',(1353.8,433.3),3500)):
    X,Y=ue(x,z)
    for a in eas.get_all_level_actors():
        b=a.get_actor_bounds(False); l=a.get_actor_label()
        if abs(b[0].x-X)-b[1].x<r and abs(b[0].y-Y)-b[1].y<r and b[1].x<30000 and not l.startswith(('Cam_','Tripo_Chal')):
            sm=a.get_component_by_class(unreal.StaticMeshComponent)
            mats=[ (s.material_interface.get_name() if s.material_interface else None) for s in sm.static_mesh.static_materials] if sm and sm.static_mesh else []
            unreal.log_warning('LQM %s %s %s ext=(%.0f,%.0f,%.0f) hid=%s mats=%s'%(nm,l,a.get_class().get_name(),b[1].x,b[1].y,b[1].z,a.is_hidden() if hasattr(a,'is_hidden') else '?',mats[:4]))
