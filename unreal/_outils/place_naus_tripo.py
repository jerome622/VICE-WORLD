# Remplace Naus_Neuf par SM_Nausicaa_Tripo (Naus_Neuf masque : hidden in game + sans collision, reversible), cale le PlayerStart sur le parvis, ajoute 2 cameras de controle.
# Emprise : contour LiDAR reel (aire 14 700 m2, centroide proto (35.9,-134.7)) -> mesh 110 x 118 m a 35 deg (axe du rectangle min.), decale de 4 m pour laisser le bassin des phoques libre.
# Sommet du toit a 31,9 m (LiDAR), base a 7 m (niveau plage). Entree : D0 proto (95.7,-133.15) -> UE (2770,-2015) ; facade vers O=(sin1.195,cos1.195).
import unreal,math
V=unreal.Vector; EAL=unreal.EditorAssetLibrary
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l=='Tripo_Nausicaa' or l.startswith('Cam_Controle_Z_N'): eas.destroy_actor(a)
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l=='Naus_Neuf': a.set_actor_hidden_in_game(True); a.set_actor_enable_collision(False); a.set_is_temporarily_hidden_in_editor(True); unreal.log_warning('LQM masque Naus_Neuf')
    if l=='Depart_Coursier': a.set_actor_location(V(4630,-1279,1145),False,False); a.set_actor_rotation(unreal.Rotator(0,0,-158.5),False); unreal.log_warning('LQM PlayerStart -> parvis (4630,-1279,1145)')
n=eas.spawn_actor_from_class(unreal.StaticMeshActor,V(-2900,-1880,700)); n.set_actor_label('Tripo_Nausicaa')
n.static_mesh_component.set_static_mesh(EAL.load_asset('/Game/Meshes/Tripo/SM_Nausicaa_Tripo')); n.set_actor_scale3d(V(117,117,117*0.71)); n.set_actor_rotation(unreal.Rotator(0,0,35),False)
def cam(lbl,pos,tgt):
    d=math.hypot(tgt[0]-pos[0],tgt[1]-pos[1]); yaw=math.degrees(math.atan2(tgt[1]-pos[1],tgt[0]-pos[0])); pit=math.degrees(math.atan2(tgt[2]-pos[2],d))
    a=eas.spawn_actor_from_class(unreal.CameraActor,V(*pos)); a.set_actor_label(lbl); a.set_actor_rotation(unreal.Rotator(0,pit,yaw),False)
cam('Cam_Controle_Z_HVN1_Aerienne',(9000,5000,7000),(-5500,-4500,800))
cam('Cam_Controle_Z_N2_Parvis',(4630,-1279,1301),(2770,-2015,1800))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True); unreal.log_warning('LQM naus tripo place ok')
