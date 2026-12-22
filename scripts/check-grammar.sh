#!/usr/bin/env bash
# npm run check:grammar — grammaire des phrases des packs avec LanguageTool (Java 21 et Maven requis).
# Avertissements seulement : la sortie liste les phrases douteuses à relire, elle ne bloque pas.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
npx tsx scripts/grammar-extract.ts > "$tmp/phrases.tsv"
(cd tools/grammar && mvn -q -B compile exec:java < "$tmp/phrases.tsv" > "$tmp/resultat.tsv")
# pack, élément, langue, règle, message, phrase
cut -f1,2,4,5,6,7 "$tmp/resultat.tsv"
n=$(wc -l < "$tmp/resultat.tsv")
echo "→ $n phrase(s) douteuse(s) à relire (LanguageTool)"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  { echo "### Grammaire (LanguageTool) : $n phrase(s) à relire"; echo; cut -f1,2,5,7 "$tmp/resultat.tsv" | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
fi
