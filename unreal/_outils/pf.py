import unreal,re,collections
c=collections.Counter()
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    c[re.sub(r'[_ ]?\d+$','',a.get_actor_label())+' | '+a.get_class().get_name()]+=1
for k,v in sorted(c.items()): unreal.log('LQM PF %s x%d'%(k,v))
