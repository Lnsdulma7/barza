<script lang="ts">
  // Un texte de la langue apprise. En coréen, la romanisation s'affiche sous le hangeul. En japonais, les kanji portent leur lecture (furigana) et, si l'apprenant le veut, le romaji ;
  // dans toutes les autres langues, c'est le texte tel quel.
  // `ruby` : texte annoté quand il n'est pas dans la table (morceau de phrase). `part` : le texte ou le romaji seul, pour une phrase
  // affichée en morceaux (mots touchables) suivie de son romaji entier. `cadre` : guillemets autour du texte.
  import { getTargetLang } from '../engine/langs'
  import { isJapanese, parseRuby, romajiPhrase } from '../engine/ecritures-ja'
  import { rubyFor } from '../engine/ruby-lookup'
  import { romanize } from '../engine/ecritures-ko'
  import { affichageJa } from './affichage-ja.svelte'
  import { affichageKo } from './affichage-ko.svelte'

  let { text, ruby, part, cadre = (s) => s }: { text: string; ruby?: string; part?: 'texte' | 'romaji'; cadre?: (s: string) => string } = $props()
  let annote = $derived(getTargetLang() === 'ja' && isJapanese(text) ? (ruby ?? rubyFor(text) ?? text) : '')
  let segs = $derived(annote && affichageJa.furigana ? parseRuby(cadre(annote)) : null)
  let romaji = $derived(annote && affichageJa.romaji && part !== 'texte' ? romajiPhrase(annote) : getTargetLang() === 'ko' && affichageKo.romanisation && part !== 'texte' ? romanize(text) : '')
</script>

{#if part === 'romaji'}{:else if segs}<span class="ja-ruby">{#each segs as s}{#if s.reading}<ruby>{s.base}<rt>{s.reading}</rt></ruby>{:else}{s.base}{/if}{/each}</span>{:else}{cadre(text)}{/if}{#if romaji}<span class="ja-romaji" lang="ja-Latn">{romaji}</span>{/if}

<style>
  ruby rt { font-size: max(0.45em, 9px); font-weight: 500; color: var(--ocre); }
  .ja-ruby { line-height: 1.9; }
  .ja-romaji { display: block; font-size: max(0.4em, 12px); font-weight: 500; line-height: 1.35; overflow-wrap: anywhere; color: var(--nouvelle); }
</style>
