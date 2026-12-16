import unreal
for n in ['SM_Abords','SM_Acces','SM_BatiProche','SM_Nausicaa','SM_Voirie']:
    m=unreal.load_asset('/Game/SecteurTemoin/'+n)
    slots=m.get_editor_property('static_materials')
    unreal.log("SM %s slots=%d tris?"%(n,len(slots)))
    for i,s in enumerate(slots):
        mi=s.material_interface
        info=""
        if mi:
            try:
                c=unreal.MaterialEditingLibrary.get_used_textures(mi) if False else ''
            except: pass
            info=mi.get_name()
        unreal.log("SLOT %s %d %s %s"%(n,i,s.material_slot_name,info))
