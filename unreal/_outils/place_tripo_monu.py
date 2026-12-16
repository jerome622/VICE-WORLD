# Place les 4 meshes Tripo (SM_*) : base calee sur le sol (trace sur Ville_Sol/HV), orientes sur l'emprise BD TOPO (rectangle de surface min.).
# Masque (hidden in game + sans collision, reversible) Monu_Basilique/Beffroi/Chateau et Chalutier_Quai_*. Repere UE cm : X=100x-6800, Y=100z+11300.
# Usage : UnrealEditor-Cmd.exe LesQuais.uproject -ExecutePythonScript=<abs>/place_tripo_monu.py -unattended -nullrhi -stdout
import unreal,math
D='/Game/Meshes/Tripo/'; EAL=unreal.EditorAssetLibrary; V=unreal.Vector
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); W=unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).get_editor_world()
ue=lambda x,z:(100*x-6800,100*z+11300)
# sol : relief IGN RGE ALTI (meme source que Ville_Sol / HV_Sol), moyenne de 5 points de l'emprise, en cm. Les traces ne touchent pas Ville_Sol en commandlet (-nullrhi).
SOL={'Tripo_Basilique':5852,'Tripo_Beffroi':5226,'Tripo_Chateau':5958}
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l.startswith('Tripo_'): eas.destroy_actor(a)
for a in eas.get_all_level_actors():
    l=a.get_actor_label()
    if l in('Monu_Basilique','Monu_Beffroi','Monu_Chateau') or l.startswith('Chalutier_Quai_'):
        a.set_actor_hidden_in_game(True); a.set_actor_enable_collision(False); a.set_is_temporarily_hidden_in_editor(True); unreal.log_warning('LQM masque %s'%l)
def poser(label,mesh,cx,cz,yaw,echelle,zf):
    X,Y=ue(cx,cz); g=SOL[label]
    a=eas.spawn_actor_from_class(unreal.StaticMeshActor,V(X,Y,g-20)); a.set_actor_label(label)
    a.static_mesh_component.set_static_mesh(EAL.load_asset(D+mesh)); a.set_actor_scale3d(V(echelle,echelle,echelle*zf)); a.set_actor_rotation(unreal.Rotator(0,0,yaw),False)
    return a
# basilique : rect 96,3 x 42,7 m, axe long a 141 deg ; modele 100 x 52 x 82 -> echelle 96,3, hauteur etiree a 101 m
poser('Tripo_Basilique','SM_Basilique_NotreDame',1489.0,304.7,141,96.3,101/(82*0.963))
# beffroi : tour 12 m, modele 28 x 28 x 100 -> echelle 42,9 (hauteur ~43 m)
poser('Tripo_Beffroi','SM_Beffroi',1353.8,433.3,56,1200/28.,1.0)
# chateau : rect 74,2 x 80,2 m a 143 deg ; modele 90 x 100 x 76 -> echelle 81, hauteur ecrasee a ~31 m
poser('Tripo_Chateau','SM_Chateau_Musee',1650.2,375.0,143,81.,0.5)
# chalutiers : sur les emplacements des anciens blocs, 20 m de long, flottaison de Mer_Manche
mer=[a for a in eas.get_all_level_actors() if a.get_actor_label()=='Mer_Manche'][0].get_actor_location().z
for i,(X,Y) in enumerate(((-4587,8067),(-1310,9992))):
    a=eas.spawn_actor_from_class(unreal.StaticMeshActor,V(X,Y,mer-150)); a.set_actor_label('Tripo_Chalutier_%d'%i)
    a.static_mesh_component.set_static_mesh(EAL.load_asset(D+'SM_Chalutier_Boulogne')); a.set_actor_scale3d(V(20,20,20)); a.set_actor_rotation(unreal.Rotator(0,0,30.4+180*i),False)
unreal.log_warning('LQM mer z=%.0f'%mer)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
unreal.log_warning('LQM place tripo ok')
