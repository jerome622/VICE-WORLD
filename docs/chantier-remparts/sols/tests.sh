# types puis les 11 tests du jeu
cd /f/VICE-WORLD
node node_modules/typescript/bin/tsc --noEmit && echo "types ok"
n=0; for f in tools/boulogne/test*.mjs; do if "/c/Program Files/nodejs/node.exe" $f >docs/chantier-remparts/sols/test.log 2>&1; then n=$((n+1)); else echo "ECHEC $f"; tail -15 docs/chantier-remparts/sols/test.log; fi; done; echo "$n tests réussis"
