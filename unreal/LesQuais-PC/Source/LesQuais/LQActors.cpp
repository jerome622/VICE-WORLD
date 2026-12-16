#include "LQActors.h"
#include "LQGame.h"
#include "Components/BoxComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Camera/CameraComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/SkeletalMesh.h"
#include "Animation/AnimationAsset.h"
#include "Materials/MaterialInstanceDynamic.h"

static bool LQTraceGround(UWorld* W, const FVector& P, FHitResult& H, const AActor* Ignore)
{
	FCollisionQueryParams Q(SCENE_QUERY_STAT(LQGround), true, Ignore);
	return W->LineTraceSingleByChannel(H, P + FVector(0, 0, 300), P - FVector(0, 0, 1200), ECC_Visibility, Q);
}

static const FLinearColor LedColors[] = {
	FLinearColor(0.1f, 0.6f, 1.f), FLinearColor(1.f, 0.1f, 0.6f), FLinearColor(0.1f, 1.f, 0.3f),
	FLinearColor(1.f, 0.55f, 0.05f), FLinearColor(0.6f, 0.2f, 1.f), FLinearColor(1.f, 1.f, 1.f), FLinearColor(1.f, 0.1f, 0.1f) };

// ---------------------------------------------------------------- Vehicule
ALQVehicle::ALQVehicle()
{
	PrimaryActorTick.bCanEverTick = true;
	Box = CreateDefaultSubobject<UBoxComponent>(TEXT("Box"));
	RootComponent = Box;
	Box->SetCollisionProfileName(TEXT("Pawn"));
	Box->SetCollisionResponseToChannel(ECC_Pawn, ECR_Ignore);
	Box->SetCollisionResponseToChannel(ECC_Camera, ECR_Ignore);
	Box->SetBoxExtent(FVector(170, 85, 45));
	Visual = CreateDefaultSubobject<USceneComponent>(TEXT("Visual"));
	Visual->SetupAttachment(Box);
	Arm = CreateDefaultSubobject<USpringArmComponent>(TEXT("Arm"));
	Arm->SetupAttachment(Box);
	Arm->bUsePawnControlRotation = true;
	Arm->bDoCollisionTest = true;
	Arm->ProbeSize = 12.f;
	Cam = CreateDefaultSubobject<UCameraComponent>(TEXT("Cam"));
	Cam->SetupAttachment(Arm);
	AutoPossessPlayer = EAutoReceiveInput::Disabled;
}

UStaticMeshComponent* ALQVehicle::AddPart(UStaticMesh* M, const FVector& Loc, const FVector& Scale, const FRotator& Rot, const FLinearColor& Col, bool bLed)
{
	UStaticMeshComponent* C = NewObject<UStaticMeshComponent>(this);
	C->SetStaticMesh(M);
	C->SetupAttachment(Visual);
	C->RegisterComponent();
	C->SetRelativeLocation(Loc);
	C->SetRelativeScale3D(Scale);
	C->SetRelativeRotation(Rot);
	C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	C->CastShadow = true;
	if (UMaterialInterface* Base = C->GetMaterial(0))
	{
		UMaterialInstanceDynamic* MID = UMaterialInstanceDynamic::Create(Base, this);
		MID->SetVectorParameterValue(TEXT("Color"), bLed ? Col * 6.f : Col);
		C->SetMaterial(0, MID);
		if (bLed) LedMats.Add(MID);
	}
	return C;
}

void ALQVehicle::Init(ELQVehicleKind InKind)
{
	Kind = InKind;
	if (Kind == ELQVehicleKind::Car)
	{
		MaxSpeed = 2400.f; Accel = 1300.f; SteerRate = 1.85f; RideHeight = 80.f;
		Box->SetBoxExtent(FVector(170, 85, 45));
		Arm->TargetArmLength = 720.f; Arm->SocketOffset = FVector(0, 0, 160);
		UStaticMesh* M = LoadObject<UStaticMesh>(nullptr, LQ_PATH_CAR);
		UStaticMeshComponent* C = NewObject<UStaticMeshComponent>(this);
		C->SetStaticMesh(M);
		C->SetupAttachment(Visual);
		C->RegisterComponent();
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		if (M)
		{
			// Mise a l'echelle : 4,08 m de long ; la longueur est l'axe horizontal le plus grand.
			const FBoxSphereBounds B = M->GetBounds();
			const bool bAlongY = B.BoxExtent.Y > B.BoxExtent.X;
			const float Len = 2.f * FMath::Max(B.BoxExtent.X, B.BoxExtent.Y);
			const float S = 408.f / FMath::Max(Len, 1.f);
			// Le prototype indique l'avant du modele sur -X.
			C->SetRelativeRotation(FRotator(0, bAlongY ? 90.f : 180.f, 0));
			C->SetRelativeScale3D(FVector(S));
			const FVector O = B.Origin;
			const FVector Rot = FRotator(0, bAlongY ? 90.f : 180.f, 0).RotateVector(FVector(O.X, O.Y, 0) * S);
			C->SetRelativeLocation(FVector(-Rot.X, -Rot.Y, -RideHeight - (O.Z - B.BoxExtent.Z) * S + 0.f));
		}
		Wheels.Empty();
	}
	else
	{
		MaxSpeed = 694.f; // 25 km/h
		Accel = 500.f; SteerRate = 2.4f; RideHeight = 60.f;
		Box->SetBoxExtent(FVector(85, 30, 30));
		Arm->TargetArmLength = 430.f; Arm->SocketOffset = FVector(0, 0, 130);
		UStaticMesh* Cube = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
		UStaticMesh* Cyl = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
		const float Z0 = -RideHeight; // sol
		const FLinearColor Dark(0.03f, 0.03f, 0.035f), Alu(0.55f, 0.57f, 0.6f);
		AddPart(Cube, FVector(0, 0, Z0 + 18), FVector(1.5f, 0.32f, 0.07f), FRotator::ZeroRotator, Dark);   // plateau
		AddPart(Cyl, FVector(70, 0, Z0 + 60), FVector(0.05f, 0.05f, 1.0f), FRotator(0, 0, 0), Alu);         // colonne de direction
		AddPart(Cube, FVector(72, 0, Z0 + 108), FVector(0.07f, 0.62f, 0.05f), FRotator::ZeroRotator, Dark);  // guidon
		for (float X : {-62.f, 78.f})
		{
			UStaticMeshComponent* W = AddPart(Cyl, FVector(X, 0, Z0 + 14), FVector(0.28f, 0.28f, 0.07f), FRotator(0, 0, 90), Dark);
			Wheels.Add(W);
		}
		AddPart(Cube, FVector(0, 0, Z0 + 10), FVector(1.3f, 0.26f, 0.02f), FRotator::ZeroRotator, LedColors[0], true); // bandeau LED
		Led = NewObject<UPointLightComponent>(this);
		Led->SetupAttachment(Visual);
		Led->RegisterComponent();
		Led->SetRelativeLocation(FVector(0, 0, Z0 + 8));
		Led->SetIntensity(5000.f);
		Led->SetAttenuationRadius(380.f);
		Led->SetLightColor(LedColors[0]);
		Led->SetCastShadows(false);
		// Coursier assis
		Rider = NewObject<USkeletalMeshComponent>(this);
		USkeletalMesh* SK = LoadObject<USkeletalMesh>(nullptr, LQ_PATH_COURIER);
		Rider->SetSkeletalMesh(SK);
		Rider->SetupAttachment(Visual);
		Rider->RegisterComponent();
		Rider->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		if (SK)
		{
			const float S = 178.f / FMath::Max(2.f * SK->GetBounds().BoxExtent.Z, 1.f);
			Rider->SetRelativeScale3D(FVector(S));
			Rider->SetRelativeRotation(FRotator(0, -90, 0));
			Rider->SetRelativeLocation(FVector(-5, 0, Z0 + 22));
		}
		Rider->SetVisibility(false, true);
	}
}

void ALQVehicle::ShowRider(bool bShow) { if (Rider) Rider->SetVisibility(bShow, true); }

void ALQVehicle::CycleLed()
{
	if (Kind != ELQVehicleKind::Scooter) return;
	LedIndex = (LedIndex + 1) % UE_ARRAY_COUNT(LedColors);
	const FLinearColor C = LedColors[LedIndex];
	if (Led) Led->SetLightColor(C);
	for (UMaterialInstanceDynamic* M : LedMats) M->SetVectorParameterValue(TEXT("Color"), C * 6.f);
}

void ALQVehicle::ResetTo(const FTransform& T)
{
	SetActorTransform(T, false, nullptr, ETeleportType::TeleportPhysics);
	Speed = 0.f; VelZ = 0.f; Pitch = Roll = 0.f; Heading = T.GetRotation().Rotator().Yaw;
}

void ALQVehicle::Tick(float Dt)
{
	Super::Tick(Dt);
	Dt = FMath::Min(Dt, 0.05f);
	ALQGameMode* GM = GetWorld()->GetAuthGameMode<ALQGameMode>();
	const bool bLive = GM && GM->State == ELQState::Playing;
	const bool bDriven = bLive && IsPlayerControlled();
	const float Th = bDriven ? Throttle : 0.f;
	const float St = bDriven ? Steer : 0.f;
	const bool bBr = bDriven && bBrake;

	if (bBr) Speed = Speed > 0 ? FMath::Max(0.f, Speed - 3200.f * Dt) : FMath::Min(0.f, Speed + 3200.f * Dt);
	else if (Th > 0.1f) Speed = Speed < 0 ? FMath::Min(0.f, Speed + 2800.f * Dt) : FMath::Min(MaxSpeed, Speed + Accel * Dt);
	else if (Th < -0.1f) Speed = Speed > 20.f ? FMath::Max(0.f, Speed - 2400.f * Dt) : FMath::Max(-MaxSpeed * 0.3f, Speed - Accel * 0.6f * Dt);
	else Speed = Speed > 0 ? FMath::Max(0.f, Speed - (bDriven ? 450.f : 1400.f) * Dt) : FMath::Min(0.f, Speed + (bDriven ? 450.f : 1400.f) * Dt);

	const float Dir = Speed >= 0 ? 1.f : -1.f;
	const float Grip = FMath::Clamp(FMath::Abs(Speed) / (0.25f * MaxSpeed), 0.f, 1.f) / (1.f + FMath::Abs(Speed) / (1.2f * MaxSpeed));
	Heading += FMath::RadiansToDegrees(St * SteerRate * Grip * Dir) * Dt;

	// Translation avec balayage contre le decor ; glissement le long des murs.
	const FVector Fwd = FRotator(0, Heading, 0).Vector();
	SetActorRotation(FRotator(Pitch, Heading, 0));
	const FVector Delta = Fwd * Speed * Dt;
	if (!Delta.IsNearlyZero())
	{
		FHitResult Hit;
		AddActorWorldOffset(Delta, true, &Hit);
		if (Hit.bBlockingHit && FMath::Abs(Hit.ImpactNormal.Z) < 0.7f)
		{
			const FVector Slide = FVector::VectorPlaneProject(Delta, Hit.ImpactNormal) * (1.f - Hit.Time);
			AddActorWorldOffset(Slide, true);
			Speed *= 0.55f;
		}
	}

	// Suivi du sol : 4 coins + gravite.
	const FVector P = GetActorLocation();
	const FVector R = FRotator(0, Heading, 0).RotateVector(FVector(0, 1, 0));
	const float L = Box->GetUnscaledBoxExtent().X * 0.8f, W = Box->GetUnscaledBoxExtent().Y * 0.8f;
	float Zs[4]; bool Ok[4]; int N = 0; float Sum = 0.f;
	const FVector Pts[4] = { P + Fwd * L, P - Fwd * L, P + R * W, P - R * W };
	for (int i = 0; i < 4; ++i)
	{
		FHitResult H;
		Ok[i] = LQTraceGround(GetWorld(), Pts[i], H, this);
		Zs[i] = Ok[i] ? H.ImpactPoint.Z : 0.f;
		if (Ok[i]) { Sum += Zs[i]; ++N; }
	}
	float Z = P.Z;
	if (N > 0)
	{
		const float Target = Sum / N + RideHeight;
		if (Z > Target + 12.f) { VelZ -= 980.f * Dt; Z = FMath::Max(Target, Z + VelZ * Dt); }
		else { VelZ = 0.f; Z = FMath::FInterpTo(Z, Target, Dt, 22.f); }
		if (Ok[0] && Ok[1]) Pitch = FMath::FInterpTo(Pitch, FMath::RadiansToDegrees(FMath::Atan2(Zs[0] - Zs[1], 2.f * L)), Dt, 8.f);
		if (Ok[2] && Ok[3]) Roll = FMath::FInterpTo(Roll, FMath::RadiansToDegrees(FMath::Atan2(Zs[3] - Zs[2], 2.f * W)) * 0.5f, Dt, 8.f);
	}
	else { VelZ -= 980.f * Dt; Z += VelZ * Dt; }
	SetActorLocationAndRotation(FVector(P.X, P.Y, Z), FRotator(Pitch, Heading, Roll));

	for (UStaticMeshComponent* Wh : Wheels) Wh->AddLocalRotation(FQuat(FVector(0, 0, 1), -Speed * Dt / 14.f));
}

// ---------------------------------------------------------------- Coursier
ALQCoursier::ALQCoursier()
{
	PrimaryActorTick.bCanEverTick = true;
	GetCapsuleComponent()->InitCapsuleSize(35.f, 90.f);
	bUseControllerRotationYaw = false;
	UCharacterMovementComponent* M = GetCharacterMovement();
	M->bOrientRotationToMovement = true;
	M->RotationRate = FRotator(0, 540, 0);
	M->MaxWalkSpeed = 540.f;
	M->JumpZVelocity = 420.f;
	M->MaxStepHeight = 45.f;
	M->SetWalkableFloorAngle(50.f);
	Arm = CreateDefaultSubobject<USpringArmComponent>(TEXT("Arm"));
	Arm->SetupAttachment(GetCapsuleComponent());
	Arm->TargetArmLength = 330.f;
	Arm->SocketOffset = FVector(0, 0, 70);
	Arm->bUsePawnControlRotation = true;
	Arm->bDoCollisionTest = true;
	Arm->ProbeSize = 12.f;
	Cam = CreateDefaultSubobject<UCameraComponent>(TEXT("Cam"));
	Cam->SetupAttachment(Arm);

	USkeletalMeshComponent* Msh = GetMesh();
	Msh->SetRelativeLocation(FVector(0, 0, -90));
	Msh->SetRelativeRotation(FRotator(0, -90, 0));
	Msh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	Msh->SetAnimationMode(EAnimationMode::AnimationSingleNode);
	USkeletalMesh* SK = LoadObject<USkeletalMesh>(nullptr, LQ_PATH_COURIER);
	if (SK)
	{
		Msh->SetSkeletalMesh(SK);
		Msh->SetRelativeScale3D(FVector(1.f)); // les animations Meshy portent deja le facteur 100 du squelette (modele en metres)
	}
	AnimIdle = LoadObject<UAnimationAsset>(nullptr, LQ_PATH_IDLE);
	AnimWalk = LoadObject<UAnimationAsset>(nullptr, LQ_PATH_WALK);
	AnimRun = LoadObject<UAnimationAsset>(nullptr, LQ_PATH_RUN);
}

void ALQCoursier::SetActive(bool bActive)
{
	SetActorHiddenInGame(!bActive);
	SetActorEnableCollision(bActive);
	GetCharacterMovement()->SetMovementMode(bActive ? MOVE_Falling : MOVE_None);
	if (!bActive) GetCharacterMovement()->Velocity = FVector::ZeroVector;
}

void ALQCoursier::Tick(float Dt)
{
	Super::Tick(Dt);
	const float V = GetVelocity().Size2D();
	GetCharacterMovement()->MaxWalkSpeed = bRun ? 900.f : 540.f;
	UAnimationAsset* Want = V < 20.f ? AnimIdle : (V > 650.f ? AnimRun : AnimWalk);
	if (Want && Want != Current)
	{
		GetMesh()->PlayAnimation(Want, true);
		Current = Want;
	}
}


ALQSeal::ALQSeal()
{
	PrimaryActorTick.bCanEverTick = true;
	Mesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Mesh"));
	RootComponent = Mesh;
	Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	if (UStaticMesh* M = LoadObject<UStaticMesh>(nullptr, TEXT("/Game/Aquarium/Phoque/StaticMeshes/Phoque.Phoque"))) Mesh->SetStaticMesh(M);
	Mesh->SetRelativeScale3D(FVector(1.15f));
}

void ALQSeal::Tick(float Dt)
{
	Super::Tick(Dt);
	T += Dt;
	const float Ang = Phase + W * T;
	const FVector Loc(A * FMath::Cos(Ang), B * FMath::Sin(Ang), Z0 + ZAmp * FMath::Sin(Ang * 1.7f + Phase));
	const FVector Vel(-A * FMath::Sin(Ang), B * FMath::Cos(Ang), ZAmp * 1.7f * FMath::Cos(Ang * 1.7f + Phase));
	const float Yaw = FMath::RadiansToDegrees(FMath::Atan2(Vel.Y, Vel.X));
	const float Pitch = FMath::RadiansToDegrees(FMath::Atan2(Vel.Z, FMath::Sqrt(Vel.X * Vel.X + Vel.Y * Vel.Y)));
	const FRotator TR(0, TankYaw, 0);
	SetActorLocationAndRotation(Center + TR.RotateVector(Loc), FRotator(Pitch * 0.6f, Yaw + TankYaw, 12.f * FMath::Sin(T * 2.3f + Phase)));
}
