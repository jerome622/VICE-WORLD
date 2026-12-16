#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "GameFramework/Character.h"
#include "LQActors.generated.h"

class UStaticMeshComponent;
class USkeletalMeshComponent;
class USpringArmComponent;
class UCameraComponent;
class UBoxComponent;
class UPointLightComponent;
class UMaterialInstanceDynamic;
class UAnimationAsset;

// Chemins des assets importes (Content/Vehicules, Content/Perso).
#define LQ_PATH_CAR TEXT("/Game/Vehicules/citadine-jaune/StaticMeshes/citadine-jaune.citadine-jaune")
#define LQ_PATH_COURIER TEXT("/Game/Perso/coursier-jeu/SkeletalMeshes/coursier-jeu.coursier-jeu")
#define LQ_PATH_IDLE TEXT("/Game/Perso/coursier-jeu/SkeletalMeshes/coursier-jeuIdle_11.coursier-jeuIdle_11")
#define LQ_PATH_WALK TEXT("/Game/Perso/coursier-jeu/SkeletalMeshes/coursier-jeuCasual_Walk_inplace.coursier-jeuCasual_Walk_inplace")
#define LQ_PATH_RUN TEXT("/Game/Perso/coursier-jeu/SkeletalMeshes/coursier-jeurun_fast_9_inplace.coursier-jeurun_fast_9_inplace")

UENUM()
enum class ELQVehicleKind : uint8 { Car, Scooter };

/** Vehicule arcade : voiture jaune ou trottinette electrique. Deplacement cinematique avec suivi du sol. */
UCLASS()
class ALQVehicle : public APawn
{
	GENERATED_BODY()
public:
	ALQVehicle();
	void Init(ELQVehicleKind InKind);
	void SetInputs(float InThrottle, float InSteer, bool bInBrake) { Throttle = InThrottle; Steer = InSteer; bBrake = bInBrake; }
	void CycleLed();
	void ResetTo(const FTransform& T);
	float GetSpeed() const { return Speed; }
	FString GetDisplayName() const { return Kind == ELQVehicleKind::Car ? TEXT("la voiture jaune") : TEXT("la trottinette"); }
	void ShowRider(bool bShow);
	bool IsGrounded() const { return VelZ == 0.f; }

	ELQVehicleKind Kind = ELQVehicleKind::Car;
	float Speed = 0.f;       // cm/s, signe = sens de marche
	float MaxSpeed = 2400.f;
	float Accel = 1300.f;
	float SteerRate = 1.85f; // rad/s
	float RideHeight = 80.f;

	UPROPERTY() UBoxComponent* Box;
	UPROPERTY() USceneComponent* Visual;
	UPROPERTY() USpringArmComponent* Arm;
	UPROPERTY() UCameraComponent* Cam;
	UPROPERTY() TArray<UStaticMeshComponent*> Wheels;
	UPROPERTY() USkeletalMeshComponent* Rider = nullptr;
	UPROPERTY() UPointLightComponent* Led = nullptr;
	UPROPERTY() TArray<UMaterialInstanceDynamic*> LedMats;
protected:
	virtual void Tick(float Dt) override;
	float Throttle = 0.f, Steer = 0.f, VelZ = 0.f, Pitch = 0.f, Roll = 0.f, Heading = 0.f;
	bool bBrake = false;
	int32 LedIndex = 0;
	UStaticMeshComponent* AddPart(UStaticMesh* M, const FVector& Loc, const FVector& Scale, const FRotator& Rot, const FLinearColor& Col, bool bLed = false);
};

/** Coursier a pied (animations Idle / Marche / Course lues directement sur le squelette importe). */
UCLASS()
class ALQCoursier : public ACharacter
{
	GENERATED_BODY()
public:
	ALQCoursier();
	void SetActive(bool bActive);
	UPROPERTY() USpringArmComponent* Arm;
	UPROPERTY() UCameraComponent* Cam;
	bool bRun = false;
protected:
	virtual void Tick(float Dt) override;
	UPROPERTY() UAnimationAsset* AnimIdle = nullptr;
	UPROPERTY() UAnimationAsset* AnimWalk = nullptr;
	UPROPERTY() UAnimationAsset* AnimRun = nullptr;
	UAnimationAsset* Current = nullptr;
};

/** Phoque nageant en boucle dans le bassin de l'aquarium. */
UCLASS()
class ALQSeal : public AActor
{
	GENERATED_BODY()
public:
	ALQSeal();
	FVector Center = FVector::ZeroVector; float TankYaw = 0.f, A = 600.f, B = 300.f, Z0 = 0.f, ZAmp = 80.f, W = 0.4f, Phase = 0.f;
protected:
	virtual void Tick(float Dt) override;
	UPROPERTY() UStaticMeshComponent* Mesh;
	float T = 0.f;
};
