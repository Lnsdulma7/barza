<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { tx } from '../../engine/langs'
  import SonIcone from '../SonIcone.svelte'
  import Cible from '../Cible.svelte'
  // E1 · Fiche de la fête (maquette E1-fiche, lot 10) : courte explication, note MD, phrases du jour,
  // puis la session de fête (12 exercices sur ses mots). Aussi rejouable depuis le calendrier (E4).
  import SubHead from '../progress/SubHead.svelte'
  import { feteCulture, feteItems, packOf, parseOccurrence } from '../../db/fetes-data'
  import { renderMarkdown } from '../../engine/markdown'
  import { practice } from '../practice.svelte'
  import { go } from '../router.svelte'
  import { canSpeak, speakTarget } from '../speech'
  import { dayMonth, feteIcon, fetesLive } from './store'

  let { occKey, from = 'accueil' }: { occKey: string; from?: 'accueil' | 'calendrier' } = $props()
  const ctx = fetesLive()
  let occ = $derived(parseOccurrence(occKey, $ctx?.birthday))
  let fete = $derived(occ?.fete)
  let culture = $derived(fete ? feteCulture(fete) : undefined)
  let items = $derived(fete ? feteItems(fete) : [])
  let phrases = $derived(items.filter((i) => i.type === 'phrase' && i.text !== fete?.salut.ro).slice(0, 2))
  let done = $derived(!!$ctx && $ctx.done.has(occKey))

  function start() {
    if (!fete || !occ) return
    practice.current = { title: fete.ro, itemIds: items.map((i) => i.id), kinds: [], pool: items, fete: { key: occ.key, icone: fete.icone } }
    go('reviser', 'quiz')
  }
</script>

{#snippet listen(text: string)}
  {#if canSpeak()}
    <button class="play" aria-label={t('fete.ecouterAria', { texte: text })} onclick={() => speakTarget(text)}>
      <SonIcone size={16} />
    </button>
  {/if}
{/snippet}

<section class="fete">
  {#if fete && occ}
    <SubHead over={from === 'calendrier' ? t('fete.calendrier') : occ.date > new Date() && occ.date.toDateString() !== new Date().toDateString() ? t('fete.prochaine') : t('fete.duJour')} title={fete.ro} back={from === 'calendrier' ? '#/profil/fetes' : '#/accueil'} />
    <div class="intro">
      <span class="ico festive"><img src={feteIcon(fete.icone)} alt="" width="64" height="64" /></span>
      <span class="i-t">
        <b>{fete.fr} · {fete.id === 'anniversaire' ? t('fete.tonJour') : dayMonth(occ.date)}</b>
        <span class="muted s13">{t('fete.niveauMots', { type: fete.ferie ? t('fete.ferie') : t('fete.populaire'), n: items.length, niveau: packOf(fete)?.pack.level ?? 'B1' })}</span>
        {#if done}<span class="ocre s13">{t('fete.dejaFaite')}</span>{/if}
      </span>
    </div>
    {#if culture}
      <div class="md body">{@html renderMarkdown(tx(culture.body))}</div>
      {#if culture.region}
        <div class="card mdnote"><span class="md-tag">MD</span><span class="s13">{tx(culture.region.note)}</span></div>
      {/if}
    {/if}
    <div class="card say">
      <span class="label">{t('fete.adire')}</span>
      {#each [{ text: fete.salut.ro, fr: fete.salut.fr }, ...phrases] as p (p.text)}
        <div class="row"><span class="r-t"><b lang={getTargetLang()}><Cible text={p.text} /></b><span class="muted s13">{p.fr}</span></span>{@render listen(p.text)}</div>
      {/each}
    </div>
    <div class="spacer"></div>
    <button class="btn block big braise" onclick={start}>{t('fete.commencer')}</button>
    <span class="muted s13 center">{t('fete.compte')}</span>
  {:else}
    <SubHead title={t('fete.inconnue')} back="#/accueil" />
  {/if}
</section>

<style>
  .fete { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 140px); }
  .intro { display: flex; gap: 14px; align-items: center; }
  .ico { width: 84px; height: 84px; flex: none; display: grid; place-items: center; }
  .ico img { image-rendering: pixelated; }
  .festive { background: var(--surface); border: 0; border-radius: 10px; box-shadow: inset 0 0 0 3px var(--surface), inset 0 0 0 4px rgba(239, 106, 92, .55); }
  .i-t { display: flex; flex-direction: column; gap: 4px; font-size: 15px; }
  .i-t b { font-weight: 600; }
  .s13 { font-size: 13px; }
  .ocre { color: var(--ocre); }
  .body { font-size: 14px; line-height: 1.5; }
  .body :global(p) { margin: 0 0 8px; }
  .mdnote { display: flex; gap: 10px; align-items: flex-start; padding: 10px 14px; line-height: 1.45; }
  .md-tag { font-size: 11px; font-weight: 700; color: #1C140C; background: var(--ocre); border-radius: 10px; padding: 1px 5px; flex: none; }
  .say { padding: 2px 14px 4px; display: flex; flex-direction: column; }
  .label { display: block; padding-top: 8px; font-size: 13px; font-weight: 700; color: var(--text-2); }
  .row { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--line); }
  .row:last-child { border-bottom: 0; }
  .r-t { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .r-t b { font-size: 16px; }
  .play { width: 40px; height: 40px; flex: none; border-radius: 999px; background: var(--surface-2); border: 0; color: var(--text); display: grid; place-items: center; cursor: pointer; }
  .spacer { flex: 1; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; }
  .center { text-align: center; }
</style>
