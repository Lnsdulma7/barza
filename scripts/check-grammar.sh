#!/usr/bin/env bash
# npm run check:grammar — grammaire des phrases des packs avec LanguageTool (Java 21 et Maven requis).
# Avertissements seulement : la sortie liste les phrases douteuses à relire, elle ne bloque pas.
set -euo pipefail
cd "$(dirname "$0")/.."
npx tsx scripts/grammar-extract.ts > /tmp/storklang-phrases.tsv
(cd tools/grammar && mvn -q -B compile exec:java < /tmp/storklang-phrases.tsv) | tee /tmp/storklang-grammaire.tsv | cut -f1-2,4-6
n=$(wc -l < /tmp/storklang-grammaire.tsv)
echo "→ $n phrase(s) douteuse(s) à relire (LanguageTool)"
