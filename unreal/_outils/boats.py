import unreal,math
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
src=[a for a in eas.get_all_level_actors() if a.get_actor_label()=='Decor_peche-avant-port'][0]
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Chalutier_Quai'): eas.destroy_actor(a)
sm=src.static_mesh_component.static_mesh; sc=src.get_actor_scale3d(); rot=src.get_actor_rotation(); z=src.get_actor_location().z
ax,ay=-6890.,5670.; bx,by=13060.,17390.; L=math.hypot(bx-ax,by-ay); U=((bx-ax)/L,(by-ay)/L); W=(-U[1],U[0]); yaw=math.degrees(math.atan2(U[1],U[0]))
unreal.log('LQM boat src rot %s scale %s z %.0f'%(rot,sc,z))
for k,t in enumerate((3200,7000,10800,14600,18400)):
    px=ax+U[0]*t+W[0]*900; py=ay+U[1]*t+W[1]*900
    if min(math.hypot(px-ox,py-oy) for ox,oy in ((2300,12800),(8800,17500)))<4500: continue
    b=eas.spawn_actor_from_class(unreal.StaticMeshActor,unreal.Vector(px,py,z)); b.set_actor_label('Chalutier_Quai_%d'%k)
    b.static_mesh_component.set_static_mesh(sm); b.set_actor_scale3d(sc)
    b.set_actor_rotation(unreal.Rotator(rot.roll,rot.pitch,yaw+(rot.yaw-yaw if False else 0)+(k%2)*180),False)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
