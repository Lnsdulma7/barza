<script lang="ts">
  // Un texte de la langue apprise. En coréen, la romanisation s'affiche sous le hangeul. En japonais, les kanji portent leur lecture (furigana) et, si l'apprenant le veut, le romaji ;
  // en chinois, chaque caractère est coloré selon son ton et le pinyin s'affiche dessous (réglable) ou au-dessus de chaque caractère (`inline`) ;
  // dans toutes les autres langues, c'est le texte tel quel.
  // `ruby` : texte annoté quand il n'est pas dans la table (morceau de phrase). `part` : le texte ou le romaji seul, pour une phrase
  // affichée en morceaux (mots touchables) suivie de son romaji entier (japonais ; en chinois, `romaji` n'affiche rien). `cadre` : guillemets autour du texte.
  // `inline` (chinois) : le pinyin se place au-dessus de chaque caractère (texte courant qui passe à la ligne), au lieu d'une ligne dessous.
  import { getTargetLang } from '../engine/langs'
  import { isJapanese, parseRuby, romajiPhrase } from '../engine/ecritures-ja'
  import { parsePinyin, toneClass } from '../engine/ecritures-zh'
  import { rubyFor } from '../engine/ruby-lookup'
  import { romanize } from '../engine/ecritures-ko'
  import { affichageJa } from './affichage-ja.svelte'
  import { affichageZh } from './affichage-zh.svelte'
  import { affichageKo } from './affichage-ko.svelte'

  let { text, ruby, part, cadre = (s) => s, inline = false }: { text: string; ruby?: string; part?: 'texte' | 'romaji'; cadre?: (s: string) => string; inline?: boolean } = $props()
  let annote = $derived(getTargetLang() === 'ja' && isJapanese(text) ? (ruby ?? rubyFor(text) ?? text) : '')
  let segs = $derived(annote && affichageJa.furigana ? parseRuby(cadre(annote)) : null)
  let romaji = $derived(annote && affichageJa.romaji && part !== 'texte' ? romajiPhrase(annote) : getTargetLang() === 'ko' && affichageKo.romanisation && part !== 'texte' ? romanize(text) : '')
  // Chinois : le texte annoté déjà connu (champ des scènes et histoires), sinon on le cherche par le texte.
  let annoteZh = $derived(getTargetLang() === 'zh' ? (ruby ?? rubyFor(text)) : undefined)
  let zsegs = $derived(annoteZh ? parsePinyin(cadre(annoteZh)) : null)
  let syllabes = $derived((zsegs ?? []).filter((s) => s.reading))
</script>

{#if part === 'romaji'}{:else if zsegs && inline}<span class="zh-inline">{#each zsegs as s}{#if s.reading}<ruby class={affichageZh.couleurs ? toneClass(s.reading) : undefined}>{s.base}{#if affichageZh.pinyin}<rp>(</rp><rt>{s.reading}</rt><rp>)</rp>{/if}</ruby>{:else}{s.base}{/if}{/each}</span>{:else if zsegs}<span class="zh-han">{#each zsegs as s}{#if s.reading && affichageZh.couleurs}<span class={toneClass(s.reading)}>{s.base}</span>{:else}{s.base}{/if}{/each}</span>{#if affichageZh.pinyin}<span class="zh-pinyin">{#each syllabes as s, i}{#if i > 0}{' '}{/if}<span class={affichageZh.couleurs ? toneClass(s.reading ?? '') : ''}>{s.reading}</span>{/each}</span>{/if}{:else if segs}<span class="ja-ruby">{#each segs as s}{#if s.reading}<ruby>{s.base}<rt>{s.reading}</rt></ruby>{:else}{s.base}{/if}{/each}</span>{:else}{cadre(text)}{/if}{#if romaji}<span class="ja-romaji" lang="ja-Latn">{romaji}</span>{/if}

<style>
  ruby rt { font-size: max(0.45em, 9px); font-weight: 500; color: var(--ocre); }
  .ja-ruby { line-height: 1.9; }
  .ja-romaji { display: block; font-size: max(0.4em, 12px); font-weight: 500; line-height: 1.35; overflow-wrap: anywhere; color: var(--nouvelle); }
  .zh-inline { line-height: 2; }
  .zh-inline ruby rt { color: inherit; font-weight: 500; }
  .zh-inline ruby:not([class]) rt { color: var(--nouvelle); }
  .zh-pinyin { display: block; font-size: 0.4em; font-weight: 500; color: var(--nouvelle); }
</style>
