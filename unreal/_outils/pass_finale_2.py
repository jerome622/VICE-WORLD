# Passe finale 2 : (a) tuile HVBati_22_13 regeneree (place du beffroi degagee), (b) remparts en M_LQ_Stylise, (c) monuments Tripo a l'echelle UNIFORME et orientes facade (+X local) :
# basilique -> Ouest (yaw 180, h 101 m), chateau -> Sud-Ouest (yaw 135, h 30 m), beffroi -> Ouest (yaw 180, h 47 m). Repere UE : X=Est, Y=Sud ; yaw 180 = face a l'Ouest.
import unreal,glob,os
ROOT='C:/Users/Utilisateur/Documents/Meshy/Projects/project_b1ff5335-59b8-405a-b66a-61721a449e54/'
EAL=unreal.EditorAssetLibrary; V=unreal.Vector
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); mgr=unreal.InterchangeManager.get_interchange_manager_scripted()
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
acts={a.get_actor_label():a for a in eas.get_all_level_actors()}
# (a)
M={k:EAL.load_asset('/Game/Materials/MI_B_'+k) for k in ['F0','F1','F2','F3','F4','R0','R1','R2','R3','R4','RT']}; M['herbe']=EAL.load_asset('/Game/Materials/MI_Herbe')
pr=unreal.ImportAssetParameters(); pr.is_automated=True
if EAL.does_asset_exist('/Game/HauteVille/HVBati_22_13'): EAL.delete_asset('/Game/HauteVille/HVBati_22_13')
sm=[a for a in mgr.import_asset('/Game/HauteVille/',unreal.InterchangeManager.create_source_data(ROOT+'LesQuais-PC/SourceAssets/SecteurTemoin/HVBati_22_13.glb'),pr) if isinstance(a,unreal.StaticMesh)][0]
for i,s_ in enumerate(sm.static_materials):
    m=M.get(str(s_.material_slot_name))
    if m: sm.set_material(i,m)
sm.get_editor_property('body_setup').set_editor_property('collision_trace_flag',unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
ns=sm.get_editor_property('nanite_settings'); ns.set_editor_property('enabled',True); sm.set_editor_property('nanite_settings',ns); EAL.save_loaded_asset(sm)
acts['HV_Bati_22_13'].static_mesh_component.set_static_mesh(sm)
# (b)
rm=acts['Monu_Remparts'].static_mesh_component.static_mesh
for i,s in enumerate(rm.static_materials):
    if str(s.material_slot_name)=='PI': rm.set_material(i,EAL.load_asset('/Game/Materials/M_LQ_Stylise'))
EAL.save_loaded_asset(rm)
# (c) echelle uniforme : facteur = hauteur cible (cm) / hauteur du mesh (cm)
def fixe(lbl,hauteur_m,yaw):
    a=acts[lbl]; b=a.static_mesh_component.static_mesh.get_bounds(); h=2*b.box_extent.z; s=hauteur_m*100.0/h
    a.set_actor_scale3d(V(s,s,s)); a.set_actor_rotation(unreal.Rotator(0,0,yaw),False)
    unreal.log_warning('LQM %s echelle %.1f hauteur mesh %.0f -> %.0f m, emprise %.0f x %.0f m, yaw %d'%(lbl,s,h,hauteur_m,2*b.box_extent.x*s/100,2*b.box_extent.y*s/100,yaw))
fixe('Tripo_Basilique',101,180); fixe('Tripo_Chateau',30,135); fixe('Tripo_Beffroi',47,180)
unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True); unreal.log_warning('LQM passe finale 2 ok')
