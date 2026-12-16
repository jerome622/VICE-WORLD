# (suffixe _HV : la tournee -LQTour ne recale pas leur hauteur sur le sol) Cameras de controle des 4 pieces Tripo (Cam_Controle_Z_*, triees apres les anciennes par la tournee -LQTour). Repere UE cm.
import unreal,math
V=unreal.Vector; eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
for a in eas.get_all_level_actors():
    if a.get_actor_label().startswith('Cam_Controle_Z_'): eas.destroy_actor(a)
ue=lambda x,z:(100*x-6800,100*z+11300)
def cam(n,pos,tgt):
    d=math.hypot(tgt[0]-pos[0],tgt[1]-pos[1]); yaw=math.degrees(math.atan2(tgt[1]-pos[1],tgt[0]-pos[0])); pit=math.degrees(math.atan2(tgt[2]-pos[2],d))
    a=eas.spawn_actor_from_class(unreal.CameraActor,V(*pos)); a.set_actor_label('Cam_Controle_Z_HV'+n); a.set_actor_rotation(unreal.Rotator(0,pit,yaw),False)
B=ue(1489.0,304.7); F=ue(1353.8,433.3); C=ue(1650.2,375.0)
cam('1_HauteVille_large',(B[0]-17000,B[1]+12000,10500),(B[0]+3000,B[1]-1000,5500))
cam('2_Basilique',(B[0]-11000,B[1]+9500,8600),(B[0],B[1],8800))
cam('3_Beffroi',(F[0]+5500,F[1]+4500,9800),(F[0],F[1],7000))
cam('4_Chateau',(C[0]-6000,C[1]+7000,9000),(C[0],C[1],6800))
cam('5_Port_Chalutiers',(-5850,10200,1900),(-4587,8067,-50))
cam('6_HVN_Naus_Aerienne',(9000,5000,7000),(-5500,-4500,800))
cam('7_N_Naus_Parvis',(4630,-1279,1301),(2770,-2015,1800))
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
