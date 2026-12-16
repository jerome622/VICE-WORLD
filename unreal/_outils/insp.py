import unreal
EAL=unreal.EditorAssetLibrary; L=unreal.MaterialEditingLibrary
for p in ['/Game/SecteurTemoin/SM_Acces','/Game/SecteurTemoin/SM_Voirie','/Game/SecteurTemoin/SM_Abords','/Game/NausDetails/NausDetails','/Game/VilleSol/VilleSol']:
    ps=[a for a in EAL.list_assets('/'.join(p.split('/')[:-1]),recursive=True,include_folder=False) if a.split('.')[0].endswith(p.split('/')[-1])]
    if not ps: unreal.log('LQM ? %s'%p); continue
    sm=EAL.load_asset(ps[0]); unreal.log('LQM UV %s canaux=%d'%(p,unreal.EditorStaticMeshLibrary.get_num_uv_channels(sm,0)))
# materiaux d'Acces : couleur de base
sm=EAL.load_asset('/Game/SecteurTemoin/SM_Acces')
out=[]
for i,s in enumerate(sm.static_materials):
    m=s.material_interface
    if not m: continue
    nm=m.get_name()
    try:
        c=None
        if isinstance(m,unreal.MaterialInstanceConstant):
            for v in m.get_editor_property('vector_parameter_values'):
                if str(v.parameter_info.name) in('Tint','BaseColor','Couleur'): c=v.parameter_value
        out.append('%d:%s:%s'%(i,nm,None if c is None else '(%.2f,%.2f,%.2f)'%(c.r,c.g,c.b)))
    except Exception as e: out.append('%d:%s:err'%(i,nm))
unreal.log('LQM ACCES '+' | '.join(out))
