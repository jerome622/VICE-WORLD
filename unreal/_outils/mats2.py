import unreal
L=unreal.MaterialEditingLibrary
for n in ('M_Voirie_1','M_Voirie_2','M_Voirie_5','M_Abords_1','M_Abords_3','M_Abords_14','M_Nausicaa_11','M_Acces_5'):
    m=unreal.load_asset('/Game/SecteurTemoin/'+n)
    ex=m.get_editor_property('expression_collection') if False else None
    texs=L.get_used_textures(m)
    unreal.log("MAT %s tex=%s"%(n,[t.get_name() for t in texs]))
    try:
        unreal.log("MAT %s nodes=%d"%(n,L.get_num_material_expressions(m)))
    except Exception as e: unreal.log("MAT err %s"%e)
