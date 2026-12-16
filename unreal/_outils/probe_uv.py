import unreal
for n in ('SM_Chalutier_Boulogne','SM_Nausicaa_Tripo','SM_Basilique_NotreDame'):
    sm=unreal.EditorAssetLibrary.load_asset('/Game/Meshes/Tripo/'+n)
    unreal.log_warning('LQM uv %s canaux=%d tris=%d verts=%d'%(n,unreal.EditorStaticMeshLibrary.get_num_uv_channels(sm,0),sm.get_num_triangles(0) if hasattr(sm,'get_num_triangles') else -1,sm.get_num_vertices(0) if hasattr(sm,'get_num_vertices') else -1))
m=unreal.EditorAssetLibrary.load_asset('/Game/Meshes/Tripo/M_Tripo_Chalutier_Boulogne')
for p in ('used_with_nanite','two_sided','shading_model','blend_mode'):
    try: unreal.log_warning('LQM mat %s=%s'%(p,m.get_editor_property(p)))
    except Exception as e: unreal.log_warning('LQM mat %s ?'%p)
