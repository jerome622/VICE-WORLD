import unreal
unreal.EditorLoadingAndSavingUtils.load_map('/Game/Maps/L_Nausicaa_Temoin')
eas=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); n={}
for a in eas.get_all_level_actors():
    l=a.get_actor_label(); p=l.split('_')[0]; n[p]=n.get(p,0)+1
    if l in('Ville_Sol','Mer_Manche') or l.startswith(('Monu','Chalutier')) or 'Basil' in l or 'Beffroi' in l or 'Chateau' in l:
        o=a.get_actor_location(); unreal.log_warning('LQM actor %s %s (%.0f,%.0f,%.0f) vis=%s'%(l,a.get_class().get_name(),o.x,o.y,o.z,not a.is_temporarily_hidden_in_editor()))
unreal.log_warning('LQM prefixes %s'%n)
