#!/bin/bash
cd /f/VICE-WORLD; S=docs/chantier-remparts/superviseur; B=/f/VICE-WORLD-sauvegarde-chantier-remparts-20261209-0410
echo "=== $(date +%T)"
echo "--- fichiers différents du départ"; diff -rq $B/src src; diff -rq $B/tools tools; diff -rq $B/public public
echo "--- gel"; sha1sum -c --quiet $S/ref-gel.sha1 && echo "hd/remparts intacts"; sha1sum -c --quiet $S/ref-data.sha1 && echo "public/data intact"; find public/data -type f | wc -l
echo "--- tsc"; node node_modules/typescript/bin/tsc --noEmit | head -15; echo "code ${PIPESTATUS[0]}"
echo "--- tests"; for t in tools/boulogne/test*.mjs; do node $t >$S/test.log 2>&1 || { echo "ROUGE $t"; tail -8 $S/test.log; cp $S/test.log $S/rouge-$(basename $t).log; }; done; echo "fin tests"
echo "--- empreintes"; node /f/VICE-WORLD-tests/r22-empreintes.mjs $S/empreintes-now.json; node $S/bati.mjs
echo "--- sols"; node $S/audit.mjs now | head -12
echo "--- sauvegardes"; for a in sols facades commerces espaces; do echo "$a: $(ls docs/chantier-remparts/$a/sauvegardes 2>/dev/null | tr '\n' ' ') journal=$(stat -c %y docs/chantier-remparts/$a/JOURNAL.md 2>/dev/null | cut -c12-19)"; done
ls -t $S/../*/*.md | head
