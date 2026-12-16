#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/HUD.h"
#include "GameFramework/SaveGame.h"
#include "LQGame.generated.h"

class ALQVehicle;
class ALQCoursier;
class UTextureRenderTarget2D;
class USceneCaptureComponent2D;

UENUM()
enum class ELQState : uint8 { Menu, Playing, Paused };

UCLASS()
class ULQSave : public USaveGame
{
	GENERATED_BODY()
public:
	UPROPERTY() float Sensitivity = 1.f;
	UPROPERTY() int32 Quality = 1; // 0 = allege, 1 = cible
};

UCLASS()
class ALQGameMode : public AGameModeBase
{
	GENERATED_BODY()
public:
	ALQGameMode();
	virtual void BeginPlay() override;
	virtual void Tick(float Dt) override;

	void NewGame(bool bMission);
	void Pause();
	void Resume();
	void ToMenu(const FString& InBanner);
	void ResetWorld();
	void Toast(const FString& Msg, float Secs = 3.f);
	void OnEnterVehicle(ALQVehicle* V);
	void SaveSettings();
	void ApplySettings();
	void ResetSettings();
	void SetStateTo(ELQState S);
	void AutoTest(float Dt);
	void BuildWorld();
	void BuildAquarium();
	FVector AqDoor = FVector::ZeroVector, AqIn = FVector::ZeroVector; float AqYaw = 0.f;
	void TourTest(float Dt);
	float AutoT = 0.f; int32 AutoStep = 0;

	ELQState State = ELQState::Menu;
	bool bMissionMode = false, bMissionRunning = false;
	float TimeLeft = 90.f;
	static constexpr float MissionSeconds = 90.f;
	static constexpr float DropRadius = 750.f;   // 7,5 m
	static constexpr float DropMaxSpeed = 220.f; // 2,2 m/s
	FString Banner, ToastText;
	float ToastTime = 0.f;
	uint64 StateFrame = 0;
	bool bTooFast = false;
	float RestartConfirm = 0.f;
	FVector Dest = FVector(-700, 9280, 121);
	FVector CourierStartLoc = FVector(9570, -2770, 1176);
	float CourierStartYaw = 157.f;

	UPROPERTY() ALQVehicle* Car = nullptr;
	UPROPERTY() ALQVehicle* Scooter = nullptr;
	UPROPERTY() ULQSave* Settings = nullptr;
	FTransform CarStart, ScooterStart;
};

UCLASS()
class ALQPlayerController : public APlayerController
{
	GENERATED_BODY()
public:
	ALQPlayerController();
	virtual void BeginPlay() override;
	virtual void PlayerTick(float Dt) override;
	void EnterVehicle(ALQVehicle* V);
	void ExitVehicle();
	void BackToCourier();
	ALQVehicle* NearestVehicle(float MaxDist) const;
	ALQVehicle* DrivenVehicle() const;
	FVector PlayerLocation() const;

	UPROPERTY() ALQCoursier* Courier = nullptr;
	FVector LastSafe = FVector::ZeroVector;
	float SafeTimer = 0.f, IdleLook = 0.f;
	ELQState LastApplied = ELQState::Paused;
};

UCLASS()
class ALQHUD : public AHUD
{
	GENERATED_BODY()
public:
	virtual void BeginPlay() override;
	virtual void DrawHUD() override;
	void DrawGameplay(class ALQGameMode* GM, ALQPlayerController* PC);
	void DrawMenu(ALQGameMode* GM, ALQPlayerController* PC);
	void DrawMinimap(ALQGameMode* GM, ALQPlayerController* PC, float X, float Y, float S);
	void Txt(const FString& S, float X, float Y, float Scale, FLinearColor C, bool bCenter = false);

	UPROPERTY() UTextureRenderTarget2D* MapRT = nullptr;
	UPROPERTY() USceneCaptureComponent2D* Capture = nullptr;
	UPROPERTY() AActor* CaptureActor = nullptr;
	float CaptureTimer = 0.f, Ratio = 1.f, MX = 0.f, MY = 0.f, LastMX = 0.f, LastMY = 0.f;
	bool bClick = false, bOptions = false;
	int32 Sel = 0;
};
