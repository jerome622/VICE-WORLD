import unreal
m=unreal.EditorAssetLibrary.load_asset('/Game/Materials/M_LQ_Terrain')
try: ex=m.get_editor_property('expression_collection').get_editor_property('expressions')
except Exception as e: ex=[]; unreal.log('LQM T err %s'%e)
for x in ex:
    s=type(x).__name__
    for p in ('parameter_name','constant','default_value','texture','r','g','b'):
        try: s+=' %s=%s'%(p,x.get_editor_property(p) if p!='texture' else x.get_editor_property(p).get_name())
        except Exception: pass
    unreal.log('LQM T '+s[:230])
