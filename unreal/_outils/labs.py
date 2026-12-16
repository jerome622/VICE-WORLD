import unreal
from collections import Counter
c=Counter()
for a in unreal.EditorLevelLibrary.get_all_level_actors():
    l=a.get_actor_label(); import re
    c[re.sub(r'[_ -]?\d+$','',l)[:40]]+=1
    if isinstance(a,unreal.StaticMeshActor) and a.static_mesh_component.static_mesh and 'Nausicaa' in a.static_mesh_component.static_mesh.get_name(): print('LQM NAUS',l,a.static_mesh_component.static_mesh.get_path_name())
print('LQM',dict(c))
