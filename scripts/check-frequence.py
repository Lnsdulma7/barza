#!/usr/bin/env python3
"""npm run check:frequence — fréquence des mots et adéquation au niveau (wordfreq, outil de développement seulement).

Pour chaque mot ou expression d'un pack non roumain : sa fréquence (échelle Zipf, ~3 = rare, ~5 = très courant) doit
correspondre au niveau déclaré (un mot A1 doit être courant). Les mots rares dans les exemples d'un élément A1-A2 sont aussi
signalés. Avertissements seulement : un mot de thème précis (une ville, un plat) est légitimement rare.
"""
import json, re, sys, os
from pathlib import Path
import math
from wordfreq import zipf_frequency, get_frequency_dict

# Japonais : MeCab n'est pas installable ici ; janome (même dictionnaire ipadic) découpe le texte et on cherche chaque
# mot dans la table de wordfreq (échelle Zipf = log10(fréquence) + 9). Un mot composé inconnu prend le plus rare de ses éléments.
_JA = {}
def zipf_ja(text: str) -> float:
    if not _JA:
        from janome.tokenizer import Tokenizer
        _JA['d'] = get_frequency_dict('ja', 'large')
        _JA['t'] = Tokenizer()
    d, t = _JA['d'], _JA['t']
    z = lambda w: math.log10(d[w]) + 9 if w in d else 0.0
    if text.endswith('する') and len(text) > 2:
        text = text[:-2]
    if z(text):
        return z(text)
    parts = [tok for tok in t.tokenize(text) if tok.part_of_speech.split(',')[0] in ('名詞', '動詞', '形容詞', '副詞')]
    return min((max(z(p.surface), z(p.base_form)) for p in parts), default=9.0)

# Seuil minimal de fréquence par niveau (en dessous : à relire). Valeurs d'amorçage, à ajuster avec l'expérience.
MIN_ZIPF = {'A1': 3.6, 'A2': 3.3, 'B1': 3.0, 'B2': 2.6}
EXAMPLE_MIN = {'A1': 2.8, 'A2': 2.6}
# Japonais : la table de wordfreq vient du web et des journaux, où les mois, les nombres et le vocabulaire du quotidien sortent plus bas qu'en Europe.
MIN_ZIPF_JA = {'A1': 2.9, 'A2': 2.5, 'B1': 2.0, 'B2': 1.6}
# Chinois : pas de jieba ici ; on cherche le mot entier dans la table de wordfreq, à défaut le plus rare de ses caractères.
MIN_ZIPF_ZH = {'A1': 3.0, 'A2': 2.6, 'B1': 2.2, 'B2': 1.8}
_ZH = {}
def zipf_zh(text: str) -> float:
    if not _ZH:
        _ZH['d'] = get_frequency_dict('zh', 'large')
    d = _ZH['d']
    z = lambda w: math.log10(d[w]) + 9 if w in d else 0.0
    return z(text) or min((z(c) for c in text), default=9.0)

WORD = re.compile(r"[^\W\d_]+(?:['’-][^\W\d_]+)*", re.U)

def known_names(path: Path) -> set[str]:
    return {l.split('#')[0].strip().lower() for l in path.read_text(encoding='utf8').splitlines() if l.split('#')[0].strip()} if path.exists() else set()

os.chdir(Path(__file__).resolve().parent.parent)

warnings = []
for f in sorted(Path('content/packs').glob('*.json')):
    pack = json.loads(f.read_text(encoding='utf8'))
    lang = pack['lang']
    if lang == 'ro' or 'items' not in pack:
        continue
    if lang == 'ko':  # wordfreq n'a pas de liste coréenne exploitable ici (découpeur MeCab absent, liste « small » trop lacunaire) : contrôle non fait
        continue
    if lang == 'ja':  # pas de lexique de noms propres japonais : les mots composés sont jugés sur leur élément le plus rare
        for item in pack['items']:
            if item['type'] != 'vocab' or item.get('level') not in MIN_ZIPF_JA:
                continue
            core = re.sub(r'[（(][^)）]*[)）]', '', item['text']).strip()
            if not re.search(r'[一-龥ァ-ヶ]', core):
                continue
            zf = zipf_ja(core)
            if zf < MIN_ZIPF_JA[item['level']]:
                warnings.append(f"[{pack['pack']['id']}] {item['id']} : « {item['text']} » est rare ({zf:.1f}) pour le niveau {item['level']}")
        continue
    if lang == 'zh':
        for item in pack['items']:
            if item['type'] != 'vocab' or item.get('level') not in MIN_ZIPF_ZH:
                continue
            zf = zipf_zh(item['text'])
            if zf < MIN_ZIPF_ZH[item['level']]:
                warnings.append(f"[{pack['pack']['id']}] {item['id']} : « {item['text']} » est rare ({zf:.1f}) pour le niveau {item['level']}")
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
