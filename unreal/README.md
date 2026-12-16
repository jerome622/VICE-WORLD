# Les Quais — projet Unreal Engine 5.8

Chantier Unreal de VICE-WORLD, voir `docs/MIGRATION-UNREAL.md` pour la proposition et la répartition des rôles.

- `LesQuais-PC/` : projet Unreal (`LesQuais.uproject`, C++ dans `Source/`, `Config/`). Unreal 5.8, Windows 11, Vulkan/D3D, plugins Python et ModelContextProtocol.
- `_outils/` : scripts Python exécutés par l'éditeur (`UnrealEditor-Cmd.exe LesQuais.uproject -ExecutePythonScript=... -unattended -nullrhi`) pour importer, matérialiser, placer et photographier. Les chemins sont à adapter.
- `Cahier-des-charges-Les-Quais-PC.md` : cadrage du jeu PC.

Non versionné : `Content/`, `SourceAssets/`, `Intermediate/`, `Saved/`, données IGN et clés (`.env`).
