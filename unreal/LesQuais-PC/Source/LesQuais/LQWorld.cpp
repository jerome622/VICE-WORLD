// Construction procedurale du quai, du mobilier maritime et des arbres (donnees du prototype Three.js).
#include "LQGame.h"
#include "LQActors.h"
#include "Engine/World.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Materials/MaterialInterface.h"
#include "EngineUtils.h"

namespace
{
	// Ligne de quai du prototype (x,z en metres) -> centimetres Unreal : X = 100x - 6800, Y = 100z + 11300.
	const FVector2D kQuay[] = { {-0.9, -56.3}, {199.7, 60.9}, {237.8, 87.0}, {256.5, 95.5}, {301.0, 124.7} };
	FVector2D ToUE(const FVector2D& P) { return FVector2D(P.X * 100.0 - 6800.0, P.Y * 100.0 + 11300.0); }

	bool Ground(UWorld* W, float X, float Y, float& Z, bool* bLandscape = nullptr)
	{
		FHitResult H;
		FCollisionQueryParams Q(SCENE_QUERY_STAT(LQWorldGround), true);
		if (!W->LineTraceSingleByChannel(H, FVector(X, Y, 6000), FVector(X, Y, -2000), ECC_Visibility, Q)) return false;
		Z = H.ImpactPoint.Z;
		if (bLandscape) *bLandscape = H.GetActor() && H.GetActor()->GetClass()->GetName().Contains(TEXT("Landscape"));
		return true;
	}

	struct FBuilder
	{
		UWorld* W; AActor* Holder; USceneComponent* Root;
		UStaticMesh *Cube, *Cyl, *Sph;
		UInstancedStaticMeshComponent* Make(UStaticMesh* M, const TCHAR* Mat)
		{
			UInstancedStaticMeshComponent* C = NewObject<UInstancedStaticMeshComponent>(Holder);
			C->SetStaticMesh(M);
			C->SetMaterial(0, LoadObject<UMaterialInterface>(nullptr, Mat));
			C->SetupAttachment(Root);
			C->SetCollisionProfileName(TEXT("BlockAll"));
			C->RegisterComponent();
			return C;
		}
	};
	// Instance d'un volume de taille S (cm), centre en C, cap Yaw.
	void Box(UInstancedStaticMeshComponent* C, const FVector& Ctr, const FVector& Size, float Yaw)
	{
		C->AddInstance(FTransform(FRotator(0, Yaw, 0), Ctr, Size / 100.f), true);
	}
}

void ALQGameMode::BuildWorld()
{
	UWorld* W = GetWorld();
	// Les arbres importes (invisibles en jeu) sont retires au profit des arbres procéduraux.
	for (TActorIterator<AStaticMeshActor> It(W); It; ++It)
	{
		UStaticMeshComponent* S = It->GetStaticMeshComponent();
		if (S && S->GetStaticMesh() && S->GetStaticMesh()->GetName().Contains(TEXT("arbre"))) It->Destroy();
	}

	FBuilder B;
	B.W = W;
	B.Holder = W->SpawnActor<AActor>();
	B.Root = NewObject<USceneComponent>(B.Holder);
	B.Holder->SetRootComponent(B.Root);
	B.Root->RegisterComponent();
	B.Cube = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
	B.Cyl = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
	B.Sph = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
	auto* Deck = B.Make(B.Cube, TEXT("/Game/Materials/MI_Beton_Trottoir.MI_Beton_Trottoir"));
	auto* Wall = B.Make(B.Cube, TEXT("/Game/Materials/MI_Naus_Pierre_Stylise.MI_Naus_Pierre_Stylise"));
	auto* Fend = B.Make(B.Cyl, TEXT("/Game/Materials/MI_Metal_Anthracite.MI_Metal_Anthracite"));
	auto* Crate = B.Make(B.Cube, TEXT("/Game/Materials/MI_Metal_Anthracite.MI_Metal_Anthracite"));
	auto* Cope = B.Make(B.Cube, TEXT("/Game/Materials/MI_Naus_Pierre_Stylise.MI_Naus_Pierre_Stylise"));
	auto* Post = B.Make(B.Cyl, TEXT("/Game/Materials/MI_Metal_Anthracite.MI_Metal_Anthracite"));
	auto* Ring = B.Make(B.Cyl, TEXT("/Game/Materials/MI_Coping.MI_Coping"));
	auto* Pole = B.Make(B.Cyl, TEXT("/Game/Materials/MI_Metal_Anthracite.MI_Metal_Anthracite"));
	auto* Head = B.Make(B.Cube, TEXT("/Game/Materials/MI_Metal_Anthracite.MI_Metal_Anthracite"));
	auto* Trunk = B.Make(B.Cyl, TEXT("/Game/Materials/MI_Ecorce.MI_Ecorce"));
	auto* Crown = B.Make(B.Sph, TEXT("/Game/Materials/MI_Feuillage.MI_Feuillage"));
	TArray<UInstancedStaticMeshComponent*> TreeComps;
	for (int32 k = 0; k < 3; ++k)
	{
		UInstancedStaticMeshComponent* C = NewObject<UInstancedStaticMeshComponent>(B.Holder);
		C->SetStaticMesh(LoadObject<UStaticMesh>(nullptr, *FString::Printf(TEXT("/Game/Arbres/Platane_%d/StaticMeshes/Platane_%d.Platane_%d"), k, k, k)));
		C->SetupAttachment(B.Root); C->SetCollisionEnabled(ECollisionEnabled::NoCollision); C->RegisterComponent();
		TreeComps.Add(C);
	}
	Trunk->SetVisibility(false); // la collision du tronc reste, le tronc visible est celui du platane
	FRandomStream TRnd(11);
	auto PlaceTree = [&](float X, float Y, float Z)
	{
		const float S = TRnd.FRandRange(.8f, 1.25f);
		Trunk->AddInstance(FTransform(FRotator::ZeroRotator, FVector(X, Y, Z + 150), FVector(.3f, .3f, 3.0f)), true);
		if (TreeComps[0]->GetStaticMesh()) TreeComps[TRnd.RandRange(0, 2)]->AddInstance(FTransform(FRotator(0, TRnd.FRandRange(0.f, 360.f), 0), FVector(X, Y, Z - 10), FVector(S)), true);
	};
	Post->SetCollisionProfileName(TEXT("BlockAll"));
	Crown->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	Ring->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	Head->SetCollisionEnabled(ECollisionEnabled::NoCollision);

	// quai plat a altitude constante : mediane des hauteurs locales (plus de paliers en escalier)
	float QTop = 15.f;
	{
		TArray<float> Tp;
		for (int32 j = 0; j + 1 < UE_ARRAY_COUNT(kQuay); ++j)
		{
			const FVector2D A = ToUE(kQuay[j]), Bp = ToUE(kQuay[j + 1]); const FVector2D D = Bp - A; const float Len = D.Size(); const FVector2D U = D / Len; const FVector2D N(U.Y, -U.X);
			for (float t = 0.f; t < Len; t += 500.f)
			{
				const FVector2D C = A + U * (t + 250.f); float Zg = 0.f, Zi = 0.f;
				if (!Ground(W, C.X + N.X * 150, C.Y + N.Y * 150, Zg)) continue;
				Ground(W, C.X + N.X * 600, C.Y + N.Y * 600, Zi); Tp.Add(FMath::Max(Zg, Zi) + 2.f);
			}
		}
		if (Tp.Num() > 0) { Tp.Sort(); QTop = FMath::Max(Tp[Tp.Num() / 2], 15.f); }
		UE_LOG(LogTemp, Display, TEXT("LQ quai altitude constante %.0f cm (%d segments)"), QTop, Tp.Num());
	}
	const float Step = 500.f; // 5 m
	float LampAcc = 1200.f; int32 Lamps = 0;
	for (int32 j = 0; j + 1 < UE_ARRAY_COUNT(kQuay); ++j)
	{
		const FVector2D A = ToUE(kQuay[j]), Bp = ToUE(kQuay[j + 1]);
		const FVector2D D = (Bp - A); const float Len = D.Size(); const FVector2D U = D / Len;
		const FVector2D N(U.Y, -U.X); // vers l'interieur des terres (cote du prototype)
		const float Yaw = FMath::RadiansToDegrees(FMath::Atan2(U.Y, U.X));
		for (float t = 0.f; t < Len; t += Step)
		{
			const float L = FMath::Min(Step, Len - t);
			const FVector2D C = A + U * (t + L * .5f);
			float Zg = 0.f, Zi = 0.f;
			if (!Ground(W, C.X + N.X * 150, C.Y + N.Y * 150, Zg)) continue;
			Ground(W, C.X + N.X * 600, C.Y + N.Y * 600, Zi);
			const float Top = QTop; (void)Zi;       // dessus du quai : au moins 1,3 m au-dessus de l'eau
			const FVector2D Dk = C + N * 300.f;                                  // dalle : 6 m vers l'interieur
			Box(Deck, FVector(Dk.X, Dk.Y, Top - 20), FVector(L + 8, 600, 40), Yaw);
			Box(Wall, FVector(Dk.X, Dk.Y, (Top - 40 - 500) * .5f), FVector(L + 8, 600, Top - 40 + 500), Yaw);  // corps du quai plein jusqu'au fond (plus de vide sombre sous le tablier)
			const FVector2D Wl = C - N * 30.f;                                   // mur de quai vertical cote eau
			Box(Wall, FVector(Wl.X, Wl.Y, (Top - 500) * .5f), FVector(L + 8, 60, Top + 500), Yaw);
			const FVector2D Cp = C - N * 5.f;                                    // pierre de couronnement
			Box(Cope, FVector(Cp.X, Cp.Y, Top + 6), FVector(L + 8, 70, 12), Yaw);
			// defenses : pneus noirs contre le mur de quai, tous les 5 m, juste au-dessus de l'eau
			Fend->AddInstance(FTransform(FRotator(0, Yaw, 90), FVector(Wl.X - N.X * 38.f, Wl.Y - N.Y * 38.f, FMath::Min(Top - 60.f, -140.f)), FVector(.5f, .5f, .35f)), true);
			// casiers de peche empiles tous les ~25 m
			if (FMath::Fmod(t + j * 700.f, 2500.f) < Step)
			{
				const FVector2D Kp = C + N * 230.f;
				Box(Crate, FVector(Kp.X, Kp.Y, Top + 25), FVector(120, 80, 50), Yaw);
				Box(Crate, FVector(Kp.X + U.X * 10, Kp.Y + U.Y * 10, Top + 75), FVector(110, 75, 50), Yaw + 4.f);
			}
			// bornes d'amarrage tous les 5,2 m (fonte, anneau)
			const FVector2D Pp = C + N * 140.f;
			Post->AddInstance(FTransform(FRotator::ZeroRotator, FVector(Pp.X, Pp.Y, Top + 38), FVector(.21f, .21f, .75f)), true);
			Ring->AddInstance(FTransform(FRotator::ZeroRotator, FVector(Pp.X, Pp.Y, Top + 66), FVector(.21f, .21f, .02f)), true);
			// lampadaires tous les ~35 m
			LampAcc += L;
			if (LampAcc >= 3500.f)
			{
				LampAcc = 0.f;
				const FVector2D Lp = C + N * 370.f, Hd = Lp - N * 60.f;
				Pole->AddInstance(FTransform(FRotator::ZeroRotator, FVector(Lp.X, Lp.Y, Top + 315), FVector(.14f, .14f, 6.3f)), true);
				Head->AddInstance(FTransform(FRotator(0, Yaw + 90, 0), FVector(Hd.X, Hd.Y, Top + 630), FVector(.25f, 1.0f, .10f)), true);
				UPointLightComponent* PL = NewObject<UPointLightComponent>(B.Holder);
				PL->SetupAttachment(B.Root); PL->RegisterComponent();
				PL->SetWorldLocation(FVector(Hd.X, Hd.Y, Top + 610));
				PL->SetIntensity(6000.f); PL->SetAttenuationRadius(1400.f); PL->SetCastShadows(false); PL->SetLightColor(FLinearColor(1.f, .85f, .6f));
				++Lamps;
			}
			// arbres d'alignement cote terres, uniquement sur le terrain nu (pas sur route, bati ou plage)
			if (FMath::Fmod(t + j * 900.f, 1800.f) < Step)
			{
				const FVector2D Tp = C + N * 1000.f; float Zt; bool bLand = false;
				if (Ground(W, Tp.X, Tp.Y, Zt, &bLand) && bLand && Zt > 30.f) 
				{
					PlaceTree(Tp.X, Tp.Y, Zt);
				}
			}
		}
	}
	// rive opposee (Capecure) : mur de quai vertical en beton gris, esplanade plate au-dessus (remplace le talus de sable)
	{
		static const FVector2D kBank[] = { {18580, 41600}, {12370, 28180}, {11330, 26160}, {10380, 25230}, {9900, 24880}, {-3240, 17610} };
		TArray<float> Tq;
		for (int32 j = 0; j + 1 < UE_ARRAY_COUNT(kBank); ++j)
		{
			const FVector2D D = kBank[j + 1] - kBank[j]; const float Len = D.Size(); const FVector2D U = D / Len; const FVector2D N(U.Y, -U.X);
			for (float t = 0.f; t < Len; t += 500.f) { float Zg; bool bL = false; const FVector2D C = kBank[j] + U * (t + 250.f); if (Ground(W, C.X + N.X * 500, C.Y + N.Y * 500, Zg, &bL) && bL) Tq.Add(Zg); }
		}
		float BTop = 300.f; if (Tq.Num() > 0) { Tq.Sort(); BTop = FMath::Clamp(Tq[Tq.Num() / 2] + 2.f, 150.f, 800.f); }
		UE_LOG(LogTemp, Display, TEXT("LQ rive opposee altitude %.0f cm (%d echantillons)"), BTop, Tq.Num());
		for (int32 j = 0; j + 1 < UE_ARRAY_COUNT(kBank); ++j)
		{
			const FVector2D A = kBank[j], Bp = kBank[j + 1]; const FVector2D D = Bp - A; const float Len = D.Size(); const FVector2D U = D / Len; const FVector2D N(U.Y, -U.X);
			const float Yaw = FMath::RadiansToDegrees(FMath::Atan2(U.Y, U.X));
			for (float t = 0.f; t < Len; t += 500.f)
			{
				const float L = FMath::Min(500.f, Len - t); const FVector2D C = A + U * (t + L * .5f);
				const FVector2D Wl = C - N * 700.f;      // face du mur : 7 m dans l'eau (recouvre le pied du talus)
				Box(Wall, FVector(Wl.X, Wl.Y, (BTop - 500) * .5f), FVector(L + 8, 100, BTop + 500), Yaw);
				Box(Cope, FVector(Wl.X + N.X * 25, Wl.Y + N.Y * 25, BTop + 6), FVector(L + 8, 90, 12), Yaw);
				const FVector2D Dk = C + N * 200.f;      // esplanade : de la face jusqu'a 11 m a l'interieur
				Box(Deck, FVector(Dk.X, Dk.Y, BTop - 20), FVector(L + 8, 1400, 40), Yaw);
				Fend->AddInstance(FTransform(FRotator(0, Yaw, 90), FVector(Wl.X - N.X * 52.f, Wl.Y - N.Y * 52.f, -140.f), FVector(.5f, .5f, .35f)), true);
			}
		}
	}
	// socles de quai en pierre sous les batiments reels poses hors du relief (plus de caissons noirs flottants)
	for (TActorIterator<AStaticMeshActor> It(W); It; ++It)
	{
		if (!It->GetActorLabel().StartsWith(TEXT("Bati_Reel"))) continue;
		FVector O, E; It->GetActorBounds(false, O, E);
		const float Zb = O.Z - E.Z;
		if (Zb >= 2000.f || (FMath::Abs(O.X) < 25000.f && FMath::Abs(O.Y) < 25000.f)) continue;
		Box(Wall, FVector(O.X, O.Y, (Zb + 30.f - 400.f) * .5f), FVector(E.X * 2 + 200, E.Y * 2 + 200, Zb + 30.f + 400.f), 0.f);
	}
	// arbres de la promenade (positions du prototype)
	static const FVector2D Trees[] = { {7300, -3000}, {8300, -1500}, {9600, 100}, {10800, 2100}, {-6900, -9240}, {-7990, -7350}, {-9930, -5120} };
	for (const FVector2D& T : Trees)
	{
		float Zt; if (!Ground(W, T.X, T.Y, Zt)) continue;
		PlaceTree(T.X, T.Y, Zt);
	}

	// voitures garees : chaque instance est posee sur la vraie surface (4 points de roues) : plus de roues enfoncees
	{
		int32 Nc = 0;
		for (TActorIterator<AActor> It(W); It; ++It)
		{
			if (!It->GetActorLabel().StartsWith(TEXT("PCG_Voitures_garees"))) continue;
			TArray<UInstancedStaticMeshComponent*> Hs; It->GetComponents(Hs);
			for (UInstancedStaticMeshComponent* H : Hs) for (int32 i = 0; i < H->GetInstanceCount(); ++i)
			{
				FTransform T; if (!H->GetInstanceTransform(i, T, true)) continue;
				const FRotator R = T.Rotator(); const FVector F = FRotator(0, R.Yaw, 0).Vector(), Rt = FVector(-F.Y, F.X, 0);
				float Zs[4]; bool Ok = true; int32 k = 0;
				for (float a : { 130.f, -130.f }) for (float b : { 75.f, -75.f })
				{
					const FVector P = T.GetLocation() + F * a + Rt * b; FHitResult Hh; FCollisionQueryParams Q(SCENE_QUERY_STAT(LQCar), true);
					if (!W->LineTraceSingleByChannel(Hh, FVector(P.X, P.Y, T.GetLocation().Z + 150.f), FVector(P.X, P.Y, T.GetLocation().Z - 250.f), ECC_Visibility, Q)) { Ok = false; break; }
					Zs[k++] = Hh.ImpactPoint.Z;
				}
				if (!Ok) continue;
				float Zc0; { FHitResult Hc; FCollisionQueryParams Qc(SCENE_QUERY_STAT(LQCar2), true); const FVector Pc = T.GetLocation();
					if (!W->LineTraceSingleByChannel(Hc, FVector(Pc.X, Pc.Y, Pc.Z + 150.f), FVector(Pc.X, Pc.Y, Pc.Z - 250.f), ECC_Visibility, Qc)) continue; Zc0 = Hc.ImpactPoint.Z; }
				const float Off = T.GetLocation().Z - Zc0;   // decalage pivot -> sol d'origine
				const float Zf = (Zs[0] + Zs[1]) * .5f, Zr = (Zs[2] + Zs[3]) * .5f, Zl = (Zs[0] + Zs[2]) * .5f, Zrr = (Zs[1] + Zs[3]) * .5f;
				const float Pitch = FMath::RadiansToDegrees(FMath::Atan2(Zf - Zr, 260.f)), Roll = FMath::RadiansToDegrees(FMath::Atan2(Zrr - Zl, 150.f));
				FVector L = T.GetLocation(); L.Z = (Zs[0] + Zs[1] + Zs[2] + Zs[3]) * .25f + Off;
				T.SetLocation(L); T.SetRotation(FRotator(Pitch, R.Yaw, Roll).Quaternion());
				H->UpdateInstanceTransform(i, T, true, true, false); ++Nc;
			}
			for (UInstancedStaticMeshComponent* H : Hs) H->MarkRenderStateDirty();
		}
		UE_LOG(LogTemp, Display, TEXT("LQ voitures recalees : %d"), Nc);
	}
	UE_LOG(LogTemp, Display, TEXT("LQ quai construit : %d lampadaires"), Lamps);
	BuildAquarium();
}

// Aquarium : bassin a phoques en bordure de plage, galerie vitree, acces par la porte de Nausicaa (E).
void ALQGameMode::BuildAquarium()
{
	UWorld* W = GetWorld();
	const float kX = -9300.f, kY = -5600.f, kYaw = 20.f;                 // centre de la galerie, cap du bassin
	float Zg = 0.f; if (!Ground(W, kX, kY, Zg)) { UE_LOG(LogTemp, Warning, TEXT("LQ aquarium : pas de sol")); return; }
	FBuilder B; B.W = W; B.Holder = W->SpawnActor<AActor>(); B.Root = NewObject<USceneComponent>(B.Holder); B.Holder->SetRootComponent(B.Root); B.Root->RegisterComponent();
	B.Cube = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
	B.Sph = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
	auto* Stone = B.Make(B.Cube, TEXT("/Game/Materials/MI_PierreQuai.MI_PierreQuai"));
	auto* Floor = B.Make(B.Cube, TEXT("/Game/Materials/MI_Dalles.MI_Dalles"));
	auto* Dark = B.Make(B.Cube, TEXT("/Game/Materials/MI_Fonte.MI_Fonte"));
	auto* Rock = B.Make(B.Sph, TEXT("/Game/Materials/MI_Terre.MI_Terre"));
	auto* Glass = B.Make(B.Cube, TEXT("/Game/Aquarium/M_Vitre.M_Vitre"));
	auto* Water = B.Make(B.Cube, TEXT("/Game/Aquarium/M_EauBassin.M_EauBassin"));
	Glass->SetCollisionProfileName(TEXT("BlockAll")); Water->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	const FRotator R(0, kYaw, 0); const FVector O(kX, kY, Zg);
	auto L2W = [&](float x, float y, float z) { return O + R.RotateVector(FVector(x, y, z)); };
	auto Put = [&](UInstancedStaticMeshComponent* C, float x, float y, float z, float sx, float sy, float sz) { C->AddInstance(FTransform(R, L2W(x, y, z), FVector(sx, sy, sz) / 100.f), true); };
	// l'ancienne galerie (murs sombres, plafond, bassin, eau, rochers) est supprimee : le bassin des phoques est le modele Bassin_Phoques accole au mur de Nausicaa
	(void)Stone; (void)Floor; (void)Dark; (void)Rock; (void)Glass; (void)Water; (void)Put; (void)L2W;
	// phoques
	FActorSpawnParameters P; P.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	const float Cfg[5][5] = { {600, 330, .38f, 0.f, 90}, {520, 300, -.45f, 1.7f, 110}, {420, 250, .5f, 3.4f, 70}, {650, 340, -.33f, 4.9f, 100}, {350, 200, .6f, 2.4f, 60} };
	for (const auto& C : Cfg)
	{
		ALQSeal* S = W->SpawnActor<ALQSeal>(ALQSeal::StaticClass(), O, FRotator::ZeroRotator, P);
		S->Center = FVector(-6929.f, -6938.f, 0.f); S->TankYaw = 81.5f; S->A = C[0] * 0.7f; S->B = 110.f; S->W = C[2]; S->Phase = C[3]; S->ZAmp = C[4] * 0.25f; S->Z0 = 770.f;
	}
	// porte de Nausicaa (parvis, donnees du prototype : X=95.7 Z=-133.15 cap 1.195 rad, dessus des gradins a 15.04 m)
	const float Yw = 1.195f, Cc = FMath::Cos(Yw), Ss = FMath::Sin(Yw);
	const FVector2D D0(2770.f, -2015.f), Out(Ss, Cc), Rt(Cc, -Ss);   // sortie (s) et droite (u) en UE
	const float Th = FMath::RadiansToDegrees(FMath::Atan2(Out.Y, Out.X)), Top = 1504.f;
	AqDoor = FVector(D0.X + Out.X * 28.f, D0.Y + Out.Y * 28.f, Top);
	// enseigne « Nausicaa » et logo au-dessus des portes
	UStaticMesh* Plane = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Plane.Plane"));
	UInstancedStaticMeshComponent* Sign = NewObject<UInstancedStaticMeshComponent>(B.Holder);
	Sign->SetStaticMesh(Plane); Sign->SetMaterial(0, LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Enseigne/M_Enseigne.M_Enseigne")));
	Sign->SetupAttachment(B.Root); Sign->SetCollisionEnabled(ECollisionEnabled::NoCollision); Sign->RegisterComponent();
	const FVector SC(D0.X + Out.X * 70.f, D0.Y + Out.Y * 70.f, Top + 415.f);
	Sign->AddInstance(FTransform(FRotator(0.f, Th + 90.f, 90.f), SC, FVector(-7.0f, 1.6f, 1.f)), true);
	{ float Zp = Zg; Ground(W, -7265.f, -6888.f, Zp); AqIn = FVector(-7265.f, -6888.f, Zp + 120.f); AqYaw = -8.5f; }
	UE_LOG(LogTemp, Display, TEXT("LQ aquarium construit en (%.0f,%.0f,%.0f)"), kX, kY, Zg);
}
