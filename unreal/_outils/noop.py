import unreal
EAL=unreal.EditorAssetLibrary
m=EAL.load_asset('/Game/Materials/M_LQ_Procedural'); unreal.MaterialEditingLibrary.recompile_material(m)
import time; time.sleep(60)
unreal.log('LQM noop')
