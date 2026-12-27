#!/usr/bin/env python3
"""Outil des gloses de contenu : extrait les textes `fr` (et `titleFr`) qui n'ont pas encore leur version dans une
langue d'interface, puis réinjecte les traductions. Voir docs/interface-i18n.md (« Gloses du contenu »).

  gloss_tool.py extract <lang> <sortie.json> <fichier-ou-dossier>...   → {"<fichier>#<chemin>": {"fr": ..., "en": ...}}
  gloss_tool.py inject  <lang> <traductions.json>                      → écrit le champ <lang> à côté de `fr`
  gloss_tool.py missing <lang> <fichier-ou-dossier>...                 → compte ce qui manque
  gloss_tool.py bump "<note>"                                          → pour chaque pack de content/packs modifié (git),
                                                                          monte la version (patch) et ajoute « Traductions … »

Un pack de la langue `lang` (ou un fichier dont le nom commence par `<lang>.`) n'a rien à traduire : l'interface est
alors dans la langue apprise et les gloses ne servent pas.
"""
import json, sys, os, glob

def files(paths):
    out = []
    for p in paths:
        out += sorted(glob.glob(os.path.join(p, '**', '*.json'), recursive=True)) if os.path.isdir(p) else [p]
    return out

def skip(path, lang):
    base = os.path.basename(path)
    return base.startswith(lang + '.') or '.schema.' in base or base.endswith('published-ids.json')

def walk(node, ptr, lang, out):
    if isinstance(node, dict):
        for fr_key, tgt in (('fr', lang), ('titleFr', 'title' + lang.capitalize())):
            if isinstance(node.get(fr_key), str) and node[fr_key].strip() and not node.get(tgt):
                en_key = 'en' if fr_key == 'fr' else 'titleEn'
                out.append((ptr + [fr_key], node[fr_key], node.get(en_key), node.get('text') if isinstance(node.get('text'), str) else None))
        for k, v in node.items(): walk(v, ptr + [k], lang, out)
    elif isinstance(node, list):
        for i, v in enumerate(node): walk(v, ptr + [i], lang, out)

def collect(lang, paths):
    res = {}
    for f in files(paths):
        if skip(f, lang): continue
        try: d = json.load(open(f, encoding='utf-8'))
        except Exception: continue
        found = []; walk(d, [], lang, found)
        for ptr, fr, en, text in found:
            key = f + '#' + '/'.join(str(x) for x in ptr)
            res[key] = {'fr': fr, **({'en': en} if en else {}), **({'text': text} if text else {})}
    return res

def main():
    cmd, lang = sys.argv[1], sys.argv[2]
    if lang == 'ro':
        sys.exit("ro : pas de glose roumaine pour l'instant (la clé `ro` sert déjà de texte dans les scènes et les conversations) ; voir docs/interface-i18n.md")
    if cmd == 'extract':
        res = collect(lang, sys.argv[4:])
        json.dump(res, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(len(res), 'textes')
    elif cmd == 'missing':
        print(len(collect(lang, sys.argv[3:])))
    elif cmd == 'inject':
        tr = json.load(open(sys.argv[3], encoding='utf-8'))
        byfile = {}
        for key, text in tr.items():
            f, ptr = key.split('#', 1); byfile.setdefault(f, []).append((ptr.split('/'), text))
        for f, items in byfile.items():
            raw = open(f, encoding='utf-8').read(); d = json.loads(raw)
            for ptr, text in items:
                node = d
                for p in ptr[:-1]: node = node[int(p)] if isinstance(node, list) else node[p]
                last = ptr[-1]
                tgt = lang if last == 'fr' else 'title' + lang.capitalize()
                assert isinstance(node, dict) and last in ('fr', 'titleFr'), key
                # insère la glose juste après `fr` (ou `titleFr`) pour garder le fichier lisible
                new = {}
                for k, v in node.items():
                    new[k] = v
                    if k == last: new[tgt] = text
                node.clear(); node.update(new)
            indent = 2 if raw.startswith('{\n  ') or raw.startswith('[\n  ') else 1 if raw.startswith('{\n ') else 2
            out = json.dumps(d, ensure_ascii=False, indent=indent) + ('\n' if raw.endswith('\n') else '')
            open(f, 'w', encoding='utf-8').write(out)
        print(len(tr), 'textes écrits dans', len(byfile), 'fichiers')

def bump(note):
    import subprocess, datetime
    changed = subprocess.run(['git', 'diff', '--name-only', '--', 'content/packs', 'content/fetes'], capture_output=True, text=True).stdout.split()
    for f in changed:
        raw = open(f, encoding='utf-8').read(); d = json.loads(raw)
        pk = d.get('pack')
        if not pk or 'version' not in pk: continue
        a, b, c = [int(x) for x in pk['version'].split('.')]
        pk['version'] = f'{a}.{b}.{c + 1}'
        pk.setdefault('changelog', []).append({'version': pk['version'], 'date': datetime.date.today().isoformat(), 'note': note})
        indent = 2 if raw.startswith('{\n  ') else 1
        open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=indent) + ('\n' if raw.endswith('\n') else ''))
    print(len(changed), 'packs montés')

if sys.argv[1] == 'bump': bump(sys.argv[2])
else: main()
