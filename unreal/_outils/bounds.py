import unreal
for p in ['/Game/Perso/coursier-jeu/SkeletalMeshes/coursier-jeu','/Game/Vehicules/citadine-jaune/StaticMeshes/citadine-jaune']:
    m=unreal.load_asset(p)
    b=m.get_bounds()
    unreal.log("BND %s origin=%s ext=%s"%(p.split('/')[-1],b.origin,b.box_extent))
