#!/usr/bin/env python3
"""npm run check:frequence — fréquence des mots et adéquation au niveau (wordfreq, outil de développement seulement).

Pour chaque mot ou expression d'un pack non roumain : sa fréquence (échelle Zipf, ~3 = rare, ~5 = très courant) doit
correspondre au niveau déclaré (un mot A1 doit être courant). Les mots rares dans les exemples d'un élément A1-A2 sont aussi
signalés. Avertissements seulement : un mot de thème précis (une ville, un plat) est légitimement rare.
"""
import json, re, sys, os
from pathlib import Path
from wordfreq import zipf_frequency

# Seuil minimal de fréquence par niveau (en dessous : à relire). Valeurs d'amorçage, à ajuster avec l'expérience.
MIN_ZIPF = {'A1': 3.6, 'A2': 3.3, 'B1': 3.0, 'B2': 2.6}
EXAMPLE_MIN = {'A1': 2.8, 'A2': 2.6}
WORD = re.compile(r"[^\W\d_]+(?:['’-][^\W\d_]+)*", re.U)

def known_names(path: Path) -> set[str]:
    return {l.split('#')[0].strip().lower() for l in path.read_text(encoding='utf8').splitlines() if l.split('#')[0].strip()} if path.exists() else set()

os.chdir(Path(__file__).resolve().parent.parent)

warnings = []
for f in sorted(Path('content/packs').glob('*.json')):
    pack = json.loads(f.read_text(encoding='utf8'))
    lang = pack['lang']
    # Japonais : wordfreq a besoin de MeCab (ipadic), qu'on n'installe pas ; la fréquence du japonais n'est donc pas contrôlée.
    if lang in ('ro', 'ja') or 'items' not in pack:
        continue
    names = known_names(Path(f'content/lexique/{lang}.txt'))
    for item in pack['items']:
        if item['type'] not in ('vocab', 'phrase'):
            continue
        level = item.get('level', 'A1')
        text = re.sub(r'\([^)]*\)', ' ', item['text']).strip()
        floor = MIN_ZIPF.get(level) if len(text.split()) <= 2 else None  # une phrase longue combine mal les fréquences
        if floor and zipf_frequency(text, lang) < floor and text.lower() not in names:
            warnings.append(f"[{pack['pack']['id']}] {item['id']} : « {item['text']} » est rare ({zipf_frequency(text, lang):.1f}) pour le niveau {level}")
        lo = EXAMPLE_MIN.get(level)
        for ex in item.get('examples', []) if lo else []:
            rare = [w for w in WORD.findall(ex['text']) if w.lower() not in names and zipf_frequency(w, lang) < lo]
            if rare:
                warnings.append(f"[{pack['pack']['id']}] {item['id']} : exemple « {ex['text']} » contient des mots rares pour {level} : {', '.join(rare)}")

for w in warnings:
    print('⚠', w)
if os.environ.get('GITHUB_STEP_SUMMARY'):
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf8') as out:
        out.write(f"### Fréquence des mots : {len(warnings)} avertissement(s)\n\n" + ''.join(f"- {w}\n" for w in warnings))
print(f"→ {len(warnings)} avertissement(s) de fréquence")
sys.exit(0)
