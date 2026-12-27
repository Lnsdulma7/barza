<script lang="ts">
  // Grammaire de fête (v0.36, menu de fête C2) : un point de grammaire tiré d'une phrase de la fête, une petite question,
  // puis on enchaîne sur l'exercice de grammaire habituel (étape « Apprendre » du chemin du jour).
  import { getTargetLang, gloss } from '../../engine/langs'
  import { t } from '../../i18n'
  import SonIcone from '../SonIcone.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import { FETE_GRAM, FETE_COURT, couleursOf } from '../../engine/fete-jour'
  import { shuffle, seededRng } from '../../engine/quiz'
  import { canSpeak, speakTarget } from '../speech'
  import { startApprendre } from '../jour/apprendre'
  import { feteById } from '../../db/fetes-data'
  import { feteIcon } from './store'

  let { feteId }: { feteId: string } = $props()
  const g = FETE_GRAM[feteId]
  const fete = feteById(feteId)
  const cols = couleursOf(feteId)
  const choix = g ? shuffle([...g.q.choix], seededRng(Date.now())) : []
  let picked = $state<string | undefined>(undefined)
  let ok = $derived(picked !== undefined && picked === g?.q.choix[0])
  const [avant, apres] = g ? g.q.ro.split('___') : ['', '']
</script>

<section class="fg gf" style="--c1:{cols[0]};--c3:{cols[2]}">
  {#if g && fete}
    <SubHead over={t('feteGram.titre')} title={g.titre} back="#/accueil" />
    <div class="intro">
      <span class="ico"><img src={feteIcon(fete.icone)} alt="" width="48" height="48" /></span>
      <span class="muted s13">{FETE_COURT[feteId] ?? fete.fr}</span>
    </div>
    <div class="card phrase">
      <span class="row"><b lang={getTargetLang()}>{g.ro}</b>
        {#if canSpeak()}<button class="play" aria-label={t('feteGram.ecouterPhrase')} onclick={() => speakTarget(g.ro)}><SonIcone size={16} /></button>{/if}
      </span>
      {#if gloss({ fr: g.fr })}<span class="muted">{gloss({ fr: g.fr })}</span>{/if}
    </div>
    <p class="expl">{g.explication}</p>
    <div class="card quest">
      <span class="label">{t('feteGram.atoi')}</span>
      <p class="q" lang={getTargetLang()}>{avant}<span class="blank" class:good={ok} class:bad={picked !== undefined && !ok}>{picked ?? '___'}</span>{apres}</p>
      {#if gloss({ fr: g.q.fr })}<p class="muted s13">{gloss({ fr: g.q.fr })}</p>{/if}
      <div class="choices" role="group" aria-label={t('feteGram.reponses')}>
        {#each choix as c (c)}
          <button class="ch" class:good={picked !== undefined && c === g.q.choix[0]} class:bad={picked === c && !ok} disabled={ok} lang={getTargetLang()} onclick={() => (picked = c)}>{c}</button>
        {/each}
      </div>
      <p class="fb" role="status">{#if ok}{t('feteGram.exact')}{:else if picked !== undefined}{t('feteGram.pasTout')}{/if}</p>
    </div>
    <div class="spacer"></div>
    <button class="btn block big" onclick={() => void startApprendre()}>{ok ? t('feteGram.continuerExo') : t('feteGram.passerExo')}</button>
  {:else}
    <SubHead title={t('feteGram.titre')} back="#/accueil" />
  {/if}
</section>

<style>
  .fg { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 140px); }
  .intro { display: flex; align-items: center; gap: 10px; }
  .ico img { image-rendering: pixelated; }
  .s13 { font-size: 13px; }
  .phrase { display: flex; flex-direction: column; gap: 4px; padding: 14px; border-left: 4px solid var(--c1); }
  .phrase .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 18px; }
  .expl { margin: 0; font-size: 15px; line-height: 1.5; }
  .quest { display: flex; flex-direction: column; gap: 6px; padding: 14px; }
  .q { margin: 0; font-size: 18px; font-weight: 600; }
  .blank { display: inline-block; min-width: 60px; text-align: center; border-bottom: 2px solid var(--ocre); padding: 0 6px; }
  .blank.good { color: var(--juste, #8fc489); border-color: currentColor; }
  .blank.bad { color: var(--flamme, #e8894a); }
  .choices { display: flex; flex-direction: column; gap: 8px; margin-top: 6px; }
  .ch { min-height: 48px; border-radius: 12px; border: 2px solid var(--line); background: var(--surface-2); color: var(--text); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
  .ch.good { border-color: var(--juste, #8fc489); }
  .ch.bad { border-color: var(--flamme, #e8894a); }
  .fb { min-height: 20px; margin: 0; font-size: 14px; color: var(--ocre); }
  .play { background: none; border: 0; color: var(--text-2); min-width: 44px; min-height: 44px; cursor: pointer; }
</style>
