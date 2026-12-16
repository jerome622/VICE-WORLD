#include "LQGame.h"
#include "Camera/CameraActor.h"
#include "EngineUtils.h"
#include "LQActors.h"
#include "Engine/World.h"
#include "Engine/Engine.h"
#include "Engine/Canvas.h"
#include "Engine/Font.h"
#include "Engine/TextureRenderTarget2D.h"
#include "Engine/SceneCapture2D.h"
#include "Components/SceneCaptureComponent2D.h"
#include "Components/CapsuleComponent.h"
#include "GameFramework/PlayerStart.h"
#include "Engine/StaticMeshActor.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/GameUserSettings.h"
#include "Kismet/GameplayStatics.h"
#include "EngineUtils.h"
#include "InputCoreTypes.h"

static const TCHAR* kSlot = TEXT("LesQuaisReglages");

static bool LQGroundAt(UWorld* W, float X, float Y, float ZHint, float& OutZ)
{
	FHitResult H;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(LQGroundAt), true);
	if (W->LineTraceSingleByChannel(H, FVector(X, Y, ZHint + 400.f), FVector(X, Y, ZHint - 1500.f), ECC_Visibility, Q)) { OutZ = H.ImpactPoint.Z; return true; }
	return false;
}

// ---------------------------------------------------------------- GameMode
ALQGameMode::ALQGameMode()
{
	PrimaryActorTick.bCanEverTick = true;
	DefaultPawnClass = ALQCoursier::StaticClass();
	PlayerControllerClass = ALQPlayerController::StaticClass();
	HUDClass = ALQHUD::StaticClass();
}

void ALQGameMode::BeginPlay()
{
	Super::BeginPlay();
	if (GEngine) GEngine->Exec(GetWorld(), TEXT("r.Shadow.Virtual.ShowScreenOverflowMessages 0"));
	Settings = Cast<ULQSave>(UGameplayStatics::LoadGameFromSlot(kSlot, 0));
	if (!Settings) Settings = Cast<ULQSave>(UGameplayStatics::CreateSaveGameObject(ULQSave::StaticClass()));
	ApplySettings();

	for (TActorIterator<APlayerStart> It(GetWorld()); It; ++It) { CourierStartLoc = It->GetActorLocation(); CourierStartYaw = It->GetActorRotation().Yaw; break; }
	{	// option de lancement -LQTP=X,Y,Yaw : demarre sur le sol reel a cet endroit (tests)
		FString Arg; TArray<FString> Pp;
		if (FParse::Value(FCommandLine::Get(), TEXT("LQTP="), Arg, false) && (Arg.ParseIntoArray(Pp, TEXT(",")), Pp.Num() >= 3))
		{
			const float X = FCString::Atof(*Pp[0]), Y = FCString::Atof(*Pp[1]); float Zg = 1100.f; FHitResult H;
			FCollisionQueryParams Q(SCENE_QUERY_STAT(LQTP), true);
			for (TActorIterator<AActor> It(GetWorld()); It; ++It) if (It->ActorHasTag(TEXT("LQ_NoSafe"))) Q.AddIgnoredActor(*It);   // sol = terrain, jamais un toit
			if (GetWorld()->LineTraceSingleByChannel(H, FVector(X, Y, 20000.f), FVector(X, Y, -3000.f), ECC_Visibility, Q)) Zg = H.ImpactPoint.Z;
			CourierStartLoc = FVector(X, Y, Zg + 100.f); CourierStartYaw = FCString::Atof(*Pp[2]);
			if (APlayerController* PC0 = UGameplayStatics::GetPlayerController(GetWorld(), 0)) if (APawn* P0 = PC0->GetPawn()) { P0->SetActorLocationAndRotation(CourierStartLoc, FRotator(0, CourierStartYaw, 0), false, nullptr, ETeleportType::TeleportPhysics); PC0->SetControlRotation(FRotator(-12, CourierStartYaw, 0)); }
		}
	}
	float Z = 1060.f;
	LQGroundAt(GetWorld(), 9930.f, -2090.f, 1060.f, Z);
	CarStart = FTransform(FRotator(0, CourierStartYaw - 40.f, 0), FVector(9930.f, -2090.f, Z + 80.f));
	float Z2 = Z;
	LQGroundAt(GetWorld(), 9700.f, -2420.f, Z, Z2);
	ScooterStart = FTransform(FRotator(0, CourierStartYaw - 40.f, 0), FVector(9700.f, -2420.f, Z2 + 60.f));

	FActorSpawnParameters P; P.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	Car = GetWorld()->SpawnActor<ALQVehicle>(ALQVehicle::StaticClass(), CarStart, P);
	Car->Init(ELQVehicleKind::Car);
	Scooter = GetWorld()->SpawnActor<ALQVehicle>(ALQVehicle::StaticClass(), ScooterStart, P);
	Scooter->Init(ELQVehicleKind::Scooter);
	Car->ResetTo(CarStart);
	Scooter->ResetTo(ScooterStart);
	BuildWorld();
	State = ELQState::Menu;
	StateFrame = GFrameCounter;
}

void ALQGameMode::SetStateTo(ELQState S) { State = S; StateFrame = GFrameCounter; }

void ALQGameMode::Toast(const FString& Msg, float Secs) { ToastText = Msg; ToastTime = Secs; }

void ALQGameMode::ApplySettings()
{
	if (UGameUserSettings* U = GEngine ? GEngine->GetGameUserSettings() : nullptr)
	{
		U->SetOverallScalabilityLevel(Settings && Settings->Quality == 0 ? 1 : 3);
		U->ApplySettings(false);
	}
}

void ALQGameMode::SaveSettings() { if (Settings) UGameplayStatics::SaveGameToSlot(Settings, kSlot, 0); }

void ALQGameMode::ResetSettings()
{
	Settings->Sensitivity = 1.f; Settings->Quality = 1;
	if (UGameUserSettings* U = GEngine->GetGameUserSettings()) U->SetFullscreenMode(EWindowMode::WindowedFullscreen);
	ApplySettings(); SaveSettings();
}

void ALQGameMode::ResetWorld()
{
	bMissionRunning = false; bTooFast = false; TimeLeft = MissionSeconds; Banner.Empty();
	if (Car) Car->ResetTo(CarStart);
	if (Scooter) { Scooter->ResetTo(ScooterStart); Scooter->ShowRider(false); }
	if (ALQPlayerController* PC = Cast<ALQPlayerController>(UGameplayStatics::GetPlayerController(this, 0))) PC->BackToCourier();
}

void ALQGameMode::NewGame(bool bMission)
{
	bMissionMode = bMission;
	ResetWorld();
	SetStateTo(ELQState::Playing);
	Toast(bMission ? TEXT("Livraison express : montez dans la voiture jaune pour lancer le chrono.") : TEXT("Exploration libre."), 5.f);
}

void ALQGameMode::Pause() { if (State == ELQState::Playing) SetStateTo(ELQState::Paused); }
void ALQGameMode::Resume() { if (State == ELQState::Paused) SetStateTo(ELQState::Playing); }
void ALQGameMode::ToMenu(const FString& InBanner) { Banner = InBanner; bMissionRunning = false; SetStateTo(ELQState::Menu); }

void ALQGameMode::OnEnterVehicle(ALQVehicle* V)
{
	if (bMissionMode && V == Car && !bMissionRunning && State == ELQState::Playing)
	{
		bMissionRunning = true; TimeLeft = MissionSeconds;
		Toast(TEXT("Chrono lancé ! Livrez au quai Gambetta."), 4.f);
	}
}

void ALQGameMode::Tick(float Dt)
{
	Super::Tick(Dt);
	if (FParse::Param(FCommandLine::Get(), TEXT("LQShot"))) AutoTest(Dt);
	if (FParse::Param(FCommandLine::Get(), TEXT("LQTour"))) TourTest(Dt);
	if (State != ELQState::Playing) return;
	ToastTime -= Dt; RestartConfirm -= Dt;
	if (!(bMissionMode && bMissionRunning)) return;
	TimeLeft -= Dt;
	ALQPlayerController* PC = Cast<ALQPlayerController>(UGameplayStatics::GetPlayerController(this, 0));
	bTooFast = false;
	if (PC && PC->DrivenVehicle() == Car && FVector::Dist2D(Car->GetActorLocation(), Dest) < DropRadius)
	{
		if (FMath::Abs(Car->GetSpeed()) < DropMaxSpeed)
		{
			ToMenu(FString::Printf(TEXT("Livraison réussie ! Il restait %d s."), FMath::CeilToInt(FMath::Max(TimeLeft, 0.f))));
			return;
		}
		bTooFast = true;
	}
	if (TimeLeft <= 0.f) ToMenu(TEXT("Temps écoulé : livraison manquée."));
}

// Mode test (-LQShot) : parcours automatique avec captures dans Saved/Screenshots.
void ALQGameMode::AutoTest(float Dt)
{
	AutoT += Dt;
	ALQPlayerController* PC = Cast<ALQPlayerController>(UGameplayStatics::GetPlayerController(this, 0));
	if (!PC) return;
	auto Shot = [&](const TCHAR* N) { PC->ConsoleCommand(FString::Printf(TEXT("HighResShot 1600x900 filename=%s"), N)); };
	if (AutoStep == 0 && AutoT > 5) { NewGame(true); AutoStep = 1; }
	else if (AutoStep == 1 && AutoT > 10) { Shot(TEXT("1_pied")); AutoStep = 2; }
	else if (AutoStep == 2 && AutoT > 12) { PC->EnterVehicle(Car); AutoStep = 3; }
	else if (AutoStep == 3 && AutoT > 16) { Shot(TEXT("2_voiture")); AutoStep = 4; }
	else if (AutoStep == 4 && AutoT > 17) { Car->ResetTo(CarStart); PC->BackToCourier(); PC->EnterVehicle(Scooter); AutoStep = 5; }
	else if (AutoStep == 5 && AutoT > 21) { Shot(TEXT("3_trottinette")); AutoStep = 6; }
	else if (AutoStep == 6 && AutoT > 24) { PC->ConsoleCommand(TEXT("quit")); }
}

// Mode test (-LQTour) : photographie chaque repere de la carte sous deux angles.
void ALQGameMode::TourTest(float Dt)
{
	struct FSpot { const TCHAR* N; float X, Y, Yaw, Up, Pitch; };
	static const FSpot Spots[] = {
		{ TEXT("p1"), 12000, 14000, 40, 900, -15 }, { TEXT("p2"), 20000, 8000, 200, 2500, -25 },
		{ TEXT("p3"), 4800, -9000, 140, 400, -8 }, { TEXT("p4"), -5000, 6000, 90, 1200, -20 } };
	AutoT += Dt;
	ALQPlayerController* PC = Cast<ALQPlayerController>(UGameplayStatics::GetPlayerController(this, 0));
	if (!PC || !PC->Courier) return;
	if (AutoStep == 0 && AutoT > 5) { NewGame(false); AutoStep = 1; AutoT = 0; return; }
	const int32 I = (int32)(AutoT / 11.f) - 0;
	const float Ph = FMath::Fmod(AutoT, 11.f);
	if (AutoStep >= 1)
	{
		TArray<ACameraActor*> Cams;
		for (TActorIterator<ACameraActor> It(GetWorld()); It; ++It) if (It->GetActorLabel().StartsWith(TEXT("Cam_Controle"))) Cams.Add(*It);
		Cams.Sort([](const ACameraActor& A, const ACameraActor& B) { return A.GetActorLabel() < B.GetActorLabel(); });
		const int32 N = Cams.Num() > 0 ? Cams.Num() : UE_ARRAY_COUNT(Spots);
		if (I >= N) { PC->ConsoleCommand(TEXT("quit")); return; }
		if (AutoStep == 1 + I * 2 && Ph > 0.f && Cams.Num() > 0)
		{
			// camera de controle a hauteur d'yeux : le coursier se place derriere elle (hors champ) pour charger le decor
			{	// hauteur d'yeux = sol reel (quai, dalle, trottoir construits au lancement) + 170
				FHitResult Hg; FCollisionQueryParams Qg(SCENE_QUERY_STAT(LQCam), true);
				const FVector L0 = Cams[I]->GetActorLocation();
				if (GetWorld()->LineTraceSingleByChannel(Hg, FVector(L0.X, L0.Y, 6000), FVector(L0.X, L0.Y, -500), ECC_Visibility, Qg))
					if (!Cams[I]->GetActorLabel().EndsWith(TEXT("H")) && !Cams[I]->GetActorLabel().Contains(TEXT("_HV"))) Cams[I]->SetActorLocation(FVector(L0.X, L0.Y, Hg.ImpactPoint.Z + (Cams[I]->GetActorLabel().EndsWith(TEXT("_6")) ? 180.f : 170.f)));
			}
			const FVector Fw = Cams[I]->GetActorForwardVector();
			PC->Courier->SetActorLocation(Cams[I]->GetActorLocation() - Fw * 600.f - FVector(0, 0, 100), false, nullptr, ETeleportType::TeleportPhysics);
			PC->Courier->GetCharacterMovement()->SetMovementMode(MOVE_Flying); PC->Courier->GetCharacterMovement()->Velocity = FVector::ZeroVector;
			PC->SetViewTargetWithBlend(Cams[I], 0.f);
			AutoStep++;
		}
		else if (AutoStep == 1 + I * 2 && Ph > 0.f)
		{
			const FSpot& S = Spots[I];
			float Z = 0;
			FHitResult H; FCollisionQueryParams Q(SCENE_QUERY_STAT(LQTour), true);
			Z = GetWorld()->LineTraceSingleByChannel(H, FVector(S.X, S.Y, 6000), FVector(S.X, S.Y, -500), ECC_Visibility, Q) ? H.ImpactPoint.Z : 300.f;
			if (S.Up < -1.f) Z = -S.Up - 120.f; else Z = Z;
			PC->Courier->SetActorLocation(FVector(S.X, S.Y, Z + 120.f + FMath::Max(S.Up, 0.f)), false, nullptr, ETeleportType::TeleportPhysics);
			PC->Courier->GetCharacterMovement()->SetMovementMode(S.Up > 0.f ? MOVE_Flying : MOVE_Walking);
			PC->Courier->GetCharacterMovement()->Velocity = FVector::ZeroVector;
			PC->SetControlRotation(FRotator(S.Pitch, S.Yaw, 0));
			AutoStep++;
		}
		else if (AutoStep == 2 + I * 2 && Ph > 9.f)
		{
			if (Cams.Num() > 0)
				{	// diagnostic : acteur / composant / materiau devant la camera (4 directions)
					for (int32 D = -30; D <= 90; D += 30)
					{
						FHitResult Hd; FCollisionQueryParams Qd(SCENE_QUERY_STAT(LQDiag), true);
						const FVector Lc = Cams[I]->GetActorLocation(); const FVector Dir = Cams[I]->GetActorRotation().Add(0, (float)D, 0).Vector();
						if (GetWorld()->LineTraceSingleByChannel(Hd, Lc, Lc + Dir * 4000.f, ECC_Visibility, Qd))
						{
							UPrimitiveComponent* Cp = Hd.GetComponent(); FString M = TEXT("-");
							if (Cp && Cp->GetNumMaterials() > 0 && Cp->GetMaterial(0)) M = Cp->GetMaterial(0)->GetName();
							UE_LOG(LogTemp, Warning, TEXT("LQDIAG cam%d yaw%+d dist=%.0f actor=%s label=%s comp=%s mat0=%s"), I + 1, D, Hd.Distance, *GetNameSafe(Hd.GetActor()), Hd.GetActor() ? *Hd.GetActor()->GetActorLabel() : TEXT("-"), *GetNameSafe(Cp), *M);
						}
					}
				}
				if (Cams.Num() > 0 && (I == 10 || I == 0 || I == 5 || I == 6))
				{	// diagnostic 3 : materiau reel par face (I==10 : eventail vers le sol ; I==0 : grille verticale autour du parvis)
					const FVector Lc = Cams[I]->GetActorLocation();
					auto Rep = [&](const FVector& A, const FVector& B, const TCHAR* Tag)
					{
						FHitResult Hd; FCollisionQueryParams Qd(SCENE_QUERY_STAT(LQDiag3), true);
						if (!GetWorld()->LineTraceSingleByChannel(Hd, A, B, ECC_Visibility, Qd)) return;
						UPrimitiveComponent* Cp = Hd.GetComponent(); FString M = TEXT("-"); int32 Sec = -1;
						if (Cp) { UMaterialInterface* Mi = Cp->GetMaterialFromCollisionFaceIndex(Hd.FaceIndex, Sec); if (Mi) M = Mi->GetName(); }
						UE_LOG(LogTemp, Warning, TEXT("LQDIAG3 %s pt=(%.0f,%.0f,%.0f) nz=%.2f label=%s comp=%s sec=%d mat=%s"), Tag, Hd.ImpactPoint.X, Hd.ImpactPoint.Y, Hd.ImpactPoint.Z, Hd.ImpactNormal.Z, Hd.GetActor() ? *Hd.GetActor()->GetActorLabel() : TEXT("-"), *GetNameSafe(Cp), Sec, *M);
					};
					if (I == 6) { for (int32 Yi = -26; Yi <= -8; ++Yi) for (int32 Pi = -8; Pi <= 8; ++Pi) { const FRotator Rr = Cams[I]->GetActorRotation() + FRotator(Pi * 0.5f, Yi * 0.5f, 0); Rep(Lc, Lc + Rr.Vector() * 60000.f, TEXT("w7")); } }
					else if (I == 5) { for (int32 Y = 15; Y <= 50; Y += 1) for (int32 Pp = -4; Pp <= 14; Pp += 1) { const FRotator Rr = Cams[I]->GetActorRotation() + FRotator((float)Pp, (float)Y, 0); Rep(Lc, Lc + Rr.Vector() * 30000.f, TEXT("sky")); } }
					else if (I == 10) { for (int32 Y = -40; Y <= 40; Y += 4) for (int32 Pp = -70; Pp <= -8; Pp += 3) { const FRotator Rr = Cams[I]->GetActorRotation() + FRotator((float)Pp, (float)Y, 0); Rep(Lc, Lc + Rr.Vector() * 20000.f, TEXT("fan")); } }
					else { for (int32 X = -4000; X <= 4000; X += 150) for (int32 Yy = -4000; Yy <= 4000; Yy += 150) Rep(Lc + FVector(X, Yy, 3000), Lc + FVector(X, Yy, -3000), TEXT("grid")); }
				}
				if (Cams.Num() > 0) UE_LOG(LogTemp, Warning, TEXT("LQDIAG5 cam%d %s loc=(%.0f,%.0f,%.0f) rot=(%.1f,%.1f,%.1f)"), I + 1, *Cams[I]->GetActorLabel(), Cams[I]->GetActorLocation().X, Cams[I]->GetActorLocation().Y, Cams[I]->GetActorLocation().Z, Cams[I]->GetActorRotation().Pitch, Cams[I]->GetActorRotation().Yaw, Cams[I]->GetActorRotation().Roll);
				if (I == 5)
				{	// diagnostic 4 : tous les composants (visibles ou non) dont le sommet depasse 26 m pres de Nausicaa
					for (TObjectIterator<UPrimitiveComponent> It; It; ++It)
					{
						UPrimitiveComponent* Pc = *It; if (!Pc->IsRegistered() || Pc->GetWorld() != GetWorld()) continue;
						const FBoxSphereBounds Bd = Pc->Bounds; const float Zt = Bd.Origin.Z + Bd.BoxExtent.Z;
						if (Zt > 2600.f && FVector2D::Distance(FVector2D(Bd.Origin.X, Bd.Origin.Y), FVector2D(-2000, -7000)) < 12000.f && Bd.BoxExtent.X < 8000.f)
							UE_LOG(LogTemp, Warning, TEXT("LQDIAG4 %s | %s | %s zt=%.0f c=(%.0f,%.0f,%.0f) e=(%.0f,%.0f,%.0f) vis=%d"), *GetNameSafe(Pc->GetOwner()), *Pc->GetOwner()->GetActorLabel(), *Pc->GetClass()->GetName(), Zt, Bd.Origin.X, Bd.Origin.Y, Bd.Origin.Z, Bd.BoxExtent.X, Bd.BoxExtent.Y, Bd.BoxExtent.Z, Pc->IsVisible());
					}
				}
				PC->ConsoleCommand(FString::Printf(TEXT("HighResShot 1600x900 filename=tour_%02d_%s"), I, Cams.Num() > 0 ? TEXT("cam") : Spots[I].N));
			AutoStep++;
		}
	}
}

// ---------------------------------------------------------------- PlayerController
ALQPlayerController::ALQPlayerController() { bShowMouseCursor = true; }

void ALQPlayerController::BeginPlay()
{
	Super::BeginPlay();
	Courier = Cast<ALQCoursier>(GetPawn());
	if (Courier) LastSafe = Courier->GetActorLocation();
	SetControlRotation(FRotator(-12, 157, 0));
}

ALQVehicle* ALQPlayerController::DrivenVehicle() const { return Cast<ALQVehicle>(GetPawn()); }

FVector ALQPlayerController::PlayerLocation() const { return GetPawn() ? GetPawn()->GetActorLocation() : FVector::ZeroVector; }

ALQVehicle* ALQPlayerController::NearestVehicle(float MaxDist) const
{
	ALQGameMode* GM = GetWorld()->GetAuthGameMode<ALQGameMode>();
	if (!GM || !Courier || DrivenVehicle()) return nullptr;
	ALQVehicle* Best = nullptr; float BD = MaxDist;
	ALQVehicle* Arr[2] = { GM->Car, GM->Scooter };
	for (ALQVehicle* V : Arr)
	{
		const float D = V ? FVector::Dist2D(V->GetActorLocation(), Courier->GetActorLocation()) : 1e9f;
		if (D < BD) { BD = D; Best = V; }
	}
	return Best;
}

void ALQPlayerController::EnterVehicle(ALQVehicle* V)
{
	if (!V || !Courier) return;
	Courier->SetActive(false);
	Possess(V);
	V->ShowRider(true);
	SetControlRotation(FRotator(-14, V->GetActorRotation().Yaw, 0));
	if (ALQGameMode* GM = GetWorld()->GetAuthGameMode<ALQGameMode>()) GM->OnEnterVehicle(V);
}

void ALQPlayerController::ExitVehicle()
{
	ALQVehicle* V = DrivenVehicle();
	if (!V || !Courier) return;
	ALQGameMode* GM = GetWorld()->GetAuthGameMode<ALQGameMode>();
	if (FMath::Abs(V->GetSpeed()) > 150.f) { if (GM) GM->Toast(TEXT("Arrêtez-vous pour descendre."), 2.f); return; }
	const FVector Side = V->GetActorRightVector() * (V->Kind == ELQVehicleKind::Car ? 260.f : 140.f);
	FVector P = V->GetActorLocation() + Side;
	FHitResult H;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(LQExit), true, V);
	if (GetWorld()->LineTraceSingleByChannel(H, P + FVector(0, 0, 300), P - FVector(0, 0, 800), ECC_Visibility, Q)) P.Z = H.ImpactPoint.Z + 95.f;
	V->ShowRider(false);
	Courier->SetActorLocation(P, false, nullptr, ETeleportType::TeleportPhysics);
	Courier->SetActive(true);
	Possess(Courier);
	SetControlRotation(FRotator(-12, V->GetActorRotation().Yaw, 0));
}

void ALQPlayerController::BackToCourier()
{
	if (!Courier) return;
	if (ALQVehicle* V = DrivenVehicle()) V->ShowRider(false);
	ALQGameMode* GM = GetWorld()->GetAuthGameMode<ALQGameMode>();
	Courier->SetActive(true);
	Courier->SetActorLocationAndRotation(GM->CourierStartLoc + FVector(0, 0, 10), FRotator(0, GM->CourierStartYaw, 0), false, nullptr, ETeleportType::TeleportPhysics);
	Possess(Courier);
	SetControlRotation(FRotator(-12, GM->CourierStartYaw, 0));
	LastSafe = GM->CourierStartLoc;
}

void ALQPlayerController::PlayerTick(float Dt)
{
	Super::PlayerTick(Dt);
	ALQGameMode* GM = GetWorld()->GetAuthGameMode<ALQGameMode>();
	if (!GM) return;
	if (LastApplied != GM->State)
	{
		LastApplied = GM->State;
		if (GM->State == ELQState::Playing) { bShowMouseCursor = false; SetInputMode(FInputModeGameOnly()); }
		else { bShowMouseCursor = true; FInputModeGameAndUI M; M.SetHideCursorDuringCapture(false); SetInputMode(M); }
	}
	if (GM->State != ELQState::Playing) { if (ALQCoursier* C = Courier) C->bRun = false; return; }
	if (GFrameCounter == GM->StateFrame) return; // evite de traiter la touche qui vient de changer d'etat

	auto Down = [this](std::initializer_list<FKey> K) { for (const FKey& k : K) if (IsInputKeyDown(k)) return true; return false; };
	auto Hit = [this](const FKey& K) { return WasInputKeyJustPressed(K); };

	if (Hit(EKeys::Escape)) { GM->Pause(); return; }

	// Camera
	const float Sens = 0.12f * (GM->Settings ? GM->Settings->Sensitivity : 1.f);
	const float DX = GetInputAnalogKeyState(EKeys::MouseX), DY = GetInputAnalogKeyState(EKeys::MouseY);
	FRotator R = GetControlRotation();
	R.Yaw += DX * Sens;
	R.Pitch = FMath::Clamp(FRotator::NormalizeAxis(R.Pitch) + DY * Sens, -65.f, 25.f);
	ALQVehicle* V = DrivenVehicle();
	IdleLook = (FMath::Abs(DX) + FMath::Abs(DY) > 0.01f) ? 0.f : IdleLook + Dt;
	if (V && IdleLook > 1.2f && FMath::Abs(V->GetSpeed()) > 300.f)
	{
		R.Yaw = FMath::FInterpTo(R.Yaw, R.Yaw + FRotator::NormalizeAxis(V->GetActorRotation().Yaw - R.Yaw), Dt, 2.5f);
		R.Pitch = FMath::FInterpTo(R.Pitch, -14.f, Dt, 2.f);
	}
	SetControlRotation(R);

	// Deplacement (ZQSD, WASD, fleches : AZERTY et QWERTY)
	const float Fw = (Down({ EKeys::W, EKeys::Z, EKeys::Up }) ? 1.f : 0.f) - (Down({ EKeys::S, EKeys::Down }) ? 1.f : 0.f);
	const float Rt = (Down({ EKeys::D, EKeys::Right }) ? 1.f : 0.f) - (Down({ EKeys::A, EKeys::Q, EKeys::Left }) ? 1.f : 0.f);
	if (V)
	{
		V->SetInputs(Fw, Rt, IsInputKeyDown(EKeys::SpaceBar));
		if (Hit(EKeys::C)) V->CycleLed();
	}
	else if (Courier)
	{
		const FRotator Y(0, R.Yaw, 0);
		Courier->AddMovementInput(FRotationMatrix(Y).GetUnitAxis(EAxis::X), Fw);
		Courier->AddMovementInput(FRotationMatrix(Y).GetUnitAxis(EAxis::Y), Rt);
		Courier->bRun = Down({ EKeys::LeftShift, EKeys::RightShift });
		if (Hit(EKeys::SpaceBar)) Courier->Jump();
	}

	if (Hit(EKeys::E)) { if (V) ExitVehicle(); else if (ALQVehicle* N = NearestVehicle(420.f)) EnterVehicle(N);
		else if (Courier && FVector::Dist2D(Courier->GetActorLocation(), GM->AqDoor) < 380.f) { Courier->SetActorLocation(GM->AqIn, false, nullptr, ETeleportType::TeleportPhysics); SetControlRotation(FRotator(0, GM->AqYaw, 0)); GM->Toast(TEXT("Aquarium de Nausicaá : les phoques"), 3.f); } }
	if (!V && Courier && FVector::Dist2D(Courier->GetActorLocation(), GM->AqDoor) < 380.f) GM->Toast(TEXT("E  Entrer dans l'aquarium"), 0.2f);

	if (Hit(EKeys::R))
	{
		if (GM->bMissionRunning && GM->RestartConfirm <= 0.f) { GM->Toast(TEXT("Une livraison est en cours : appuyez encore sur R pour recommencer."), 3.f); GM->RestartConfirm = 3.f; }
		else GM->NewGame(GM->bMissionMode);
	}

	// Securite : sortie de limites / chute -> dernier emplacement sur
	APawn* Pw = GetPawn();
	if (!Pw) return;
	const FVector L = Pw->GetActorLocation();
	const bool bOut = L.Z < -20000.f || FMath::Abs(L.X) > 90000.f || FMath::Abs(L.Y) > 90000.f;
	const bool bGrounded = V ? V->IsGrounded() : (Courier && Courier->GetCharacterMovement()->IsMovingOnGround());
	SafeTimer += Dt;
	// emplacement sur = sol praticable seulement : jamais un toit/batiment (tag LQ_NoSafe) ni un point sous/pres de l'eau (mer a Z=-215)
	bool bSafeGround = false;
	if (!bOut && bGrounded && SafeTimer > 1.f)
	{
		FHitResult SH; FCollisionQueryParams Qs(SCENE_QUERY_STAT(LQSafe), true); Qs.AddIgnoredActor(Pw);
		if (GetWorld()->LineTraceSingleByChannel(SH, L, L - FVector(0, 0, 400), ECC_Visibility, Qs))
		{
			const AActor* GA = SH.GetActor();
			bSafeGround = GA && !GA->ActorHasTag(TEXT("LQ_NoSafe")) && SH.ImpactPoint.Z > -165.f;
		}
	}
	if (bSafeGround) { LastSafe = L; SafeTimer = 0.f; }
	else if (SafeTimer > 1.f) SafeTimer = 1.f;
	if (bOut || Hit(EKeys::T))
	{
		if (V) V->ResetTo(FTransform(V->GetActorRotation(), LastSafe + FVector(0, 0, 40)));
		else if (Courier) Courier->SetActorLocation(LastSafe + FVector(0, 0, 40), false, nullptr, ETeleportType::TeleportPhysics);
		GM->Toast(bOut ? TEXT("Hors limites : retour au dernier emplacement sûr.") : TEXT("Retour au dernier emplacement sûr."), 3.f);
	}
}

// ---------------------------------------------------------------- HUD
void ALQHUD::BeginPlay()
{
	Super::BeginPlay();
	MapRT = NewObject<UTextureRenderTarget2D>(this);
	MapRT->InitAutoFormat(512, 512);
	MapRT->UpdateResourceImmediate(true);
	CaptureActor = GetWorld()->SpawnActor<ASceneCapture2D>(FVector(0, 0, 8000), FRotator(-90, 0, 0));
	if (CaptureActor)
	{
		Capture = Cast<ASceneCapture2D>(CaptureActor)->GetCaptureComponent2D();
		Capture->ProjectionType = ECameraProjectionMode::Orthographic;
		Capture->OrthoWidth = 6000.f;
		Capture->TextureTarget = MapRT;
		Capture->CaptureSource = ESceneCaptureSource::SCS_FinalColorLDR;
		Capture->bCaptureEveryFrame = false;
		Capture->bCaptureOnMovement = false;
		Capture->PostProcessSettings.bOverride_AutoExposureMethod = true;
		Capture->PostProcessSettings.AutoExposureMethod = EAutoExposureMethod::AEM_Manual;
		Capture->PostProcessSettings.bOverride_AutoExposureBias = true;
		Capture->PostProcessSettings.AutoExposureBias = 9.f;
	}
}

void ALQHUD::Txt(const FString& S, float X, float Y, float Scale, FLinearColor C, bool bCenter)
{
	UFont* F = GEngine->GetMediumFont();
	float W = 0, H = 0;
	GetTextSize(S, W, H, F, Scale);
	DrawText(S, C, bCenter ? X - W * 0.5f : X, Y, F, Scale);
}

void ALQHUD::DrawHUD()
{
	Super::DrawHUD();
	ALQGameMode* GM = GetWorld()->GetAuthGameMode<ALQGameMode>();
	ALQPlayerController* PC = Cast<ALQPlayerController>(GetOwningPlayerController());
	if (!GM || !PC || !Canvas) return;
	int32 IX, IY; PC->GetViewportSize(IX, IY);
	Ratio = IX > 0 ? Canvas->ClipX / IX : 1.f;
	PC->GetMousePosition(MX, MY); MX *= Ratio; MY *= Ratio;

	if (GM->State == ELQState::Playing) DrawGameplay(GM, PC);
	else DrawMenu(GM, PC);
}

void ALQHUD::DrawMinimap(ALQGameMode* GM, ALQPlayerController* PC, float X, float Y, float S)
{
	if (!Capture || !MapRT || !PC->GetPawn()) return;
	const FVector P = PC->GetPawn()->GetActorLocation();
	const float Yaw = PC->GetControlRotation().Yaw;
	CaptureTimer -= GetWorld()->GetDeltaSeconds();
	if (CaptureTimer <= 0.f)
	{
		CaptureTimer = 0.1f;
		CaptureActor->SetActorLocationAndRotation(FVector(P.X, P.Y, P.Z + 6000.f), FRotator(-90, Yaw, 0));
		Capture->CaptureScene();
	}
	DrawRect(FLinearColor(0.02f, 0.04f, 0.07f, 0.9f), X - 4, Y - 4, S + 8, S + 8);
	Canvas->K2_DrawTexture(MapRT, FVector2D(X, Y), FVector2D(S, S), FVector2D(0, 0), FVector2D(1, 1), FLinearColor::White, BLEND_Opaque, 0.f, FVector2D::ZeroVector);
	const float K = S / 6000.f, CX = X + S * .5f, CY = Y + S * .5f, Yr = FMath::DegreesToRadians(Yaw);
	auto Mark = [&](const FVector& W, FLinearColor C, float Sz, bool bClamp)
	{
		const FVector D = W - P;
		float Fw = D.X * FMath::Cos(Yr) + D.Y * FMath::Sin(Yr), Rt = -D.X * FMath::Sin(Yr) + D.Y * FMath::Cos(Yr);
		float PX = Rt * K, PY = -Fw * K;
		const float Lim = S * .5f - 8.f;
		if (bClamp) { const float M = FMath::Max(FMath::Abs(PX), FMath::Abs(PY)); if (M > Lim) { PX *= Lim / M; PY *= Lim / M; } }
		else if (FMath::Abs(PX) > Lim || FMath::Abs(PY) > Lim) return;
		DrawRect(C, CX + PX - Sz * .5f, CY + PY - Sz * .5f, Sz, Sz);
	};
	if (GM->Car && GM->Car != PC->GetPawn()) Mark(GM->Car->GetActorLocation(), FLinearColor(1, .85f, .1f), 9.f, false);
	if (GM->Scooter && GM->Scooter != PC->GetPawn()) Mark(GM->Scooter->GetActorLocation(), FLinearColor(.2f, 1.f, .5f), 9.f, false);
	if (GM->bMissionMode) Mark(GM->Dest, FLinearColor(1.f, .35f, .1f), 13.f, true);
	// joueur : fleche vers le haut
	DrawLine(CX, CY - 10, CX - 7, CY + 8, FLinearColor::White, 3.f);
	DrawLine(CX, CY - 10, CX + 7, CY + 8, FLinearColor::White, 3.f);
	DrawLine(CX - 7, CY + 8, CX + 7, CY + 8, FLinearColor::White, 3.f);
	Txt(TEXT("N"), CX - FMath::Sin(Yr) * 0 + (-FMath::Sin(Yr)) * (S * .5f - 14), CY - FMath::Cos(Yr) * (S * .5f - 14) - 8, .9f, FLinearColor(1, .5f, .4f), true);
}

void ALQHUD::DrawGameplay(ALQGameMode* GM, ALQPlayerController* PC)
{
	const float W = Canvas->ClipX, H = Canvas->ClipY;
	const FLinearColor Ink(0.03f, 0.06f, 0.1f, 0.78f);
	DrawMinimap(GM, PC, W - 250.f, 24.f, 220.f);

	// Bandeau mission / exploration
	if (GM->bMissionMode)
	{
		DrawRect(Ink, W * .5f - 250, 16, 500, GM->bMissionRunning ? 92.f : 48.f);
		if (GM->bMissionRunning)
		{
			const int32 T = FMath::CeilToInt(FMath::Max(GM->TimeLeft, 0.f));
			const bool bUrgent = GM->TimeLeft < 15.f;
			const bool bFlash = bUrgent && FMath::Fmod(GM->TimeLeft, 1.f) > .5f;
			Txt(FString::Printf(TEXT("%s%02d:%02d"), bUrgent ? TEXT("URGENT  ") : TEXT(""), T / 60, T % 60), W * .5f, 22, 2.4f, bUrgent ? (bFlash ? FLinearColor(1, .3f, .2f) : FLinearColor::White) : FLinearColor(1, .8f, .3f), true);
			const float D = FVector::Dist2D(GM->Car->GetActorLocation(), GM->Dest);
			Txt(FString::Printf(TEXT("Livraison · quai Gambetta · %d m"), FMath::RoundToInt(D / 100.f)), W * .5f, 72, 1.0f, FLinearColor::White, true);
			if (GM->bTooFast) Txt(TEXT("Ralentissez : arrêtez-vous dans la zone (moins de 8 km/h)"), W * .5f, 114, 1.1f, FLinearColor(1, .8f, .3f), true);
		}
		else Txt(TEXT("Livraison express · montez dans la voiture jaune pour lancer le chrono (90 s)"), W * .5f, 28, 1.0f, FLinearColor::White, true);
	}

	// Vitesse + etat vehicule
	if (ALQVehicle* V = PC->DrivenVehicle())
	{
		DrawRect(Ink, 24, H - 120, 230, 96);
		Txt(FString::Printf(TEXT("%d km/h"), FMath::RoundToInt(FMath::Abs(V->GetSpeed()) * 0.036f)), 40, H - 112, 2.2f, FLinearColor::White);
		Txt(V->Kind == ELQVehicleKind::Car ? TEXT("Voiture jaune") : TEXT("Trottinette · max 25 km/h"), 40, H - 56, 1.0f, FLinearColor(.7f, .85f, 1.f));
	}

	// Aide contextuelle
	FString Help;
	ALQVehicle* DV = PC->DrivenVehicle();
	if (DV) Help = FString::Printf(TEXT("E  Descendre (à l'arrêt)    Espace  Frein%s    T  Dernier point sûr    R  Recommencer    Échap  Pause"), DV->Kind == ELQVehicleKind::Scooter ? TEXT("    C  Couleur LED") : TEXT(""));
	else if (ALQVehicle* N = PC->NearestVehicle(420.f)) Help = FString::Printf(TEXT("E  Monter dans %s"), *N->GetDisplayName());
	else Help = TEXT("ZQSD / flèches  Marcher    Maj  Courir    Espace  Sauter    Souris  Caméra    Échap  Pause");
	DrawRect(Ink, W * .5f - 520, H - 52, 1040, 38);
	Txt(Help, W * .5f, H - 45, 0.95f, FLinearColor::White, true);

	if (GM->ToastTime > 0.f && !GM->ToastText.IsEmpty())
	{
		DrawRect(Ink, W * .5f - 440, H - 130, 880, 44);
		Txt(GM->ToastText, W * .5f, H - 120, 1.1f, FLinearColor(1, .85f, .4f), true);
	}
}

void ALQHUD::DrawMenu(ALQGameMode* GM, ALQPlayerController* PC)
{
	const float W = Canvas->ClipX, H = Canvas->ClipY;
	const bool bPaused = GM->State == ELQState::Paused;
	DrawRect(FLinearColor(0.01f, 0.03f, 0.06f, 0.62f), 0, 0, W, H);
	DrawRect(FLinearColor(0.95f, 0.62f, 0.12f, 1.f), W * .5f - 300, H * .17f + 92, 600, 3);
	Txt(TEXT("BOULOGNE-SUR-MER"), W * .5f, H * .17f - 26, 1.6f, FLinearColor(.8f, .9f, 1.f), true);
	Txt(TEXT("BOULOGNE CITY GANG"), W * .5f, H * .17f + 14, 2.6f, FLinearColor::White, true);
	if (!GM->Banner.IsEmpty() && !bPaused && !bOptions) Txt(GM->Banner, W * .5f, H * .17f + 110, 1.3f, FLinearColor(1, .85f, .4f), true);
	if (bPaused && !bOptions) Txt(TEXT("PAUSE"), W * .5f, H * .17f + 110, 1.3f, FLinearColor(1, .85f, .4f), true);

	// Entrees clavier / souris
	auto K = [PC](std::initializer_list<FKey> Ks) { for (const FKey& k : Ks) if (PC->WasInputKeyJustPressed(k)) return true; return false; };
	const bool bFresh = GFrameCounter != GM->StateFrame;
	bClick = bFresh && PC->WasInputKeyJustPressed(EKeys::LeftMouseButton);
	const bool bEnter = bFresh && K({ EKeys::Enter, EKeys::SpaceBar });
	const bool bLeft = bFresh && K({ EKeys::Left }), bRight = bFresh && K({ EKeys::Right });
	static int32 Count = 4;
	if (bFresh && K({ EKeys::Up, EKeys::W, EKeys::Z })) Sel = (Sel + Count - 1) % Count;
	if (bFresh && K({ EKeys::Down, EKeys::S })) Sel = (Sel + 1) % Count;
	const float CX = W * .5f, Y0 = H * .17f + 175.f, BW = 460.f, BH = 48.f, Gap = 60.f;
	TArray<FString> Items;
	if (bOptions)
	{
		UGameUserSettings* U = GEngine->GetGameUserSettings();
		const bool bFull = U && U->GetFullscreenMode() != EWindowMode::Windowed;
		Items = { FString::Printf(TEXT("Sensibilité de la caméra :  %.1f"), GM->Settings->Sensitivity),
			FString::Printf(TEXT("Affichage :  %s"), bFull ? TEXT("Plein écran") : TEXT("Fenêtré")),
			FString::Printf(TEXT("Graphismes :  %s"), GM->Settings->Quality == 1 ? TEXT("Cible (élevé)") : TEXT("Allégé")),
			TEXT("Rétablir les réglages par défaut"), TEXT("Retour") };
	}
	else if (bPaused) Items = { TEXT("Reprendre"), TEXT("Recommencer"), TEXT("Options"), TEXT("Menu principal"), TEXT("Quitter") };
	else Items = { GM->Banner.IsEmpty() ? TEXT("Jouer · livraison express") : TEXT("Rejouer · livraison express"), TEXT("Exploration libre"), TEXT("Options"), TEXT("Quitter") };
	Count = Items.Num();
	Sel = FMath::Clamp(Sel, 0, Count - 1);

	int32 Act = -1;
	for (int32 i = 0; i < Items.Num(); ++i)
	{
		const float Cy = Y0 + i * Gap;
		const bool bHover = MX >= CX - BW * .5f && MX <= CX + BW * .5f && MY >= Cy - BH * .5f && MY <= Cy + BH * .5f;
		if (bHover && (FMath::Abs(MX - LastMX) + FMath::Abs(MY - LastMY) > 0.5f || bClick)) Sel = i;
		const bool bOn = Sel == i;
		DrawRect(bOn ? FLinearColor(0.95f, 0.62f, 0.12f, 0.95f) : FLinearColor(0.05f, 0.09f, 0.14f, 0.85f), CX - BW * .5f, Cy - BH * .5f, BW, BH);
		DrawRect(FLinearColor(1, 1, 1, bOn ? .9f : .25f), CX - BW * .5f, Cy - BH * .5f, BW, 2);
		Txt(Items[i], CX, Cy - 12.f, 1.15f, bOn ? FLinearColor(.02f, .03f, .05f) : FLinearColor::White, true);
		if ((bClick && bHover) || (bEnter && Sel == i)) Act = i;
	}
	LastMX = MX; LastMY = MY;

	auto SetQuality = [&]() { GM->Settings->Quality = 1 - GM->Settings->Quality; GM->ApplySettings(); GM->SaveSettings(); };
	auto ToggleFull = [&]() { if (UGameUserSettings* U = GEngine->GetGameUserSettings()) { U->SetFullscreenMode(U->GetFullscreenMode() == EWindowMode::Windowed ? EWindowMode::WindowedFullscreen : EWindowMode::Windowed); U->ApplySettings(false); } };
	auto Sens = [&](float D) { GM->Settings->Sensitivity = FMath::Clamp(GM->Settings->Sensitivity + D, 0.3f, 3.f); GM->SaveSettings(); };
	if (bOptions)
	{
		if (Sel == 0 && (bLeft || bRight)) Sens(bRight ? .1f : -.1f);
		if (Sel == 1 && (bLeft || bRight)) ToggleFull();
		if (Sel == 2 && (bLeft || bRight)) SetQuality();
		if (Act == 0) Sens(.1f);
		if (Act == 1) ToggleFull();
		if (Act == 2) SetQuality();
		if (Act == 3) GM->ResetSettings();
		if (Act == 4 || (bFresh && K({ EKeys::Escape }))) { bOptions = false; Sel = 0; }
	}
	else if (bPaused)
	{
		if (Act == 0 || (bFresh && K({ EKeys::Escape }))) GM->Resume();
		else if (Act == 1) GM->NewGame(GM->bMissionMode);
		else if (Act == 2) { bOptions = true; Sel = 0; }
		else if (Act == 3) { GM->ToMenu(TEXT("")); Sel = 0; }
		else if (Act == 4) PC->ConsoleCommand(TEXT("quit"));
	}
	else
	{
		if (Act == 0) GM->NewGame(true);
		else if (Act == 1) GM->NewGame(false);
		else if (Act == 2) { bOptions = true; Sel = 0; }
		else if (Act == 3) PC->ConsoleCommand(TEXT("quit"));
	}
	Txt(TEXT("Clavier : flèches + Entrée   ·   Souris : clic   ·   Échap : pause en jeu   ·   Données : IGN, OpenStreetMap"), W * .5f, H - 40, .85f, FLinearColor(.7f, .8f, .95f), true);
}
