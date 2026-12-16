using UnrealBuildTool;
public class LesQuaisEditorTarget : TargetRules
{
	public LesQuaisEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("LesQuais");
	}
}
