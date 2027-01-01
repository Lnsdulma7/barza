<script lang="ts">
  // Un texte de la langue apprise. En coréen, la romanisation s'affiche sous le hangeul. En japonais, les kanji portent leur lecture (furigana) et, si l'apprenant le veut, le romaji ;
  // dans toutes les autres langues, c'est le texte tel quel.
  import { getTargetLang } from '../engine/langs'
  import { kanaToRomaji, parseRuby, readingOf } from '../engine/ecritures-ja'
  import { rubyFor } from '../engine/ruby-lookup'
  import { romanize } from '../engine/ecritures-ko'
  import { affichageJa } from './affichage-ja.svelte'
  import { affichageKo } from './affichage-ko.svelte'

  let { text }: { text: string } = $props()
  let ja = $derived(getTargetLang() === 'ja')
  let segs = $derived(ja && affichageJa.furigana ? parseRuby(rubyFor(text) ?? text) : null)
  let romaji = $derived(ja && affichageJa.romaji ? kanaToRomaji(readingOf(rubyFor(text) ?? text)) : getTargetLang() === 'ko' && affichageKo.romanisation ? romanize(text) : '')
</script>

{#if segs}<span class="ja-ruby">{#each segs as s}{#if s.reading}<ruby>{s.base}<rt>{s.reading}</rt></ruby>{:else}{s.base}{/if}{/each}</span>{:else}{text}{/if}{#if romaji}<span class="ja-romaji">{romaji}</span>{/if}

<style>
  ruby rt { font-size: 0.45em; font-weight: 500; color: var(--ocre); }
  .ja-ruby { line-height: 1.9; }
  .ja-romaji { display: block; font-size: 0.4em; font-weight: 500; color: var(--nouvelle); }
</style>
