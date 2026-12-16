import unreal
acts=unreal.EditorLevelLibrary.get_all_level_actors()
c=[a for a in acts if a.get_actor_label()=='Cam_Controle_9'][0]
p=c.get_actor_location(); yaw=c.get_actor_rotation().yaw
print('LQM cam9',p,yaw)
import math
cx,cy=p.x/100,p.y/100
for a in acts:
    l=a.get_actor_label()
    if not l.startswith('Abords'): continue
    sm=a.static_mesh_component.static_mesh
    sm.set_editor_property("allow_cpu_access",True)
    for i in range(sm.get_num_sections(0)):
        V,T,N,U,C=unreal.ProceduralMeshLibrary.get_section_from_static_mesh(sm,0,i)
        xs=[v.x for v in V];ys=[v.y for v in V];zs=[v.z for v in V]
        if not xs: continue
        mx=sum(xs)/len(xs);my=sum(ys)/len(ys)
        if max(xs)>-92 and min(xs)<-66 and max(ys)>-92 and min(ys)<-70 and (max(xs)-min(xs))<40:
            print('LQM sec',i,sm.get_material(i).get_name(),'bbox',round(min(xs),1),round(max(xs),1),round(min(ys),1),round(max(ys),1),'z',round(min(zs),1),round(max(zs),1),'tris',len(T)//3)
for a in acts:
    l=a.get_actor_label()
    if any(k in l for k in ('Naus','Phoque','Bassin','Detail')):
        o,e=a.get_actor_bounds(False); print('LQM actor',l,o,e)
