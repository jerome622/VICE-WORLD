using UnrealBuildTool;
public class LesQuaisTarget : TargetRules
{
	public LesQuaisTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("LesQuais");
	}
}
