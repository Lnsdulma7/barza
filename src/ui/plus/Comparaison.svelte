<script lang="ts">
  // Gratuit face à Plus, dans l'esprit de la page « Super » de Duolingo (maquette validée le 2026-12-25) : ciel sombre, Barza, tableau.
  // Les chiffres sont ceux des offres ; aucun chiffre de réussite inventé.
  import { t } from '../../i18n'
  import { tParts } from '../../i18n/helpers'
  import { go } from '../router.svelte'
  import Plus from '../Plus.svelte'
  import BarzaFilm from './BarzaFilm.svelte'
  import banc from '../../assets/plus/banc0.webp'

  const titre = tParts('plus.compare.titre', { x: t('plus.compare.x') })
  type Cellule = 'oui' | 'non' | string
  const LIGNES: { l: string; g: Cellule; p: Cellule }[] = [
    { l: 'leconsHistoires', g: 'oui', p: 'oui' },
    { l: 'coeurs', g: '5', p: '10' },
    { l: 'langues', g: '2', p: 'troisOuPlus' },
    { l: 'conversation', g: 'non', p: 'parJour1' },
    { l: 'textes', g: 'non', p: 'parJour3' },
    { l: 'voix', g: 'non', p: 'oui' },
  ]
  const valeur = (c: Cellule) => (/^\d+$/.test(c) ? c : t(`plus.compare.${c}` as 'plus.compare.parJour1'))
</script>

{#snippet cellule(c: Cellule)}
  {#if c === 'oui'}
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label={t('plus.compare.inclus')}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  {:else if c === 'non'}
    <span class="non" role="img" aria-label={t('plus.compare.nonInclus')}></span>
  {:else}
    <b class="v">{valeur(c)}</b>
  {/if}
{/snippet}

<div class="etape">
  <div class="ciel">
    <div class="top">
      <a class="x" href="#/accueil/plus/rappel" aria-label={t('plus.retour')}><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></a>
      <span class="etq"><Plus taille="16px" /></span>
    </div>
    <h1>{#each titre as p}{#if p.slot}<em>{p.text}</em>{:else}{p.text}{/if}{/each}</h1>
    <div class="barza"><BarzaFilm taille={240} /></div>
    <img class="banc" src={banc} alt="" />
  </div>
  <div class="tb" role="table">
    <div class="l"></div><div class="g h">{t('plus.compare.gratuit')}</div><div class="p h"><Plus taille="15px" /></div>
    {#each LIGNES as r}
      <div class="l">{t(`plus.compare.${r.l}` as 'plus.compare.coeurs')}</div>
      <div class="g">{@render cellule(r.g)}</div>
      <div class="p">{@render cellule(r.p)}</div>
    {/each}
  </div>
  <div class="pied"><button class="btn block" onclick={() => go('accueil', 'plus/choisir')}>{t('plus.compare.continuer')}</button></div>
</div>

<style>
  .etape { display: flex; flex-direction: column; margin: calc(-16px - env(safe-area-inset-top)) -16px 0; min-height: 100dvh; }
  .ciel {
    flex: none; height: 392px; position: relative; overflow: hidden; color: #fff; text-align: center; padding: calc(14px + env(safe-area-inset-top)) 20px 0;
    background: linear-gradient(#2b1862, #7a4fc8 96%);
  }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .x { width: 44px; height: 44px; margin-left: -10px; display: grid; place-items: center; color: #e9defc; }
  .etq :global(.etiquette) { background: #e9defc; color: #5a34a4; padding: 3px 11px; border-radius: 8px; }
  h1 { position: relative; z-index: 1; margin: 4px 0 0; font-size: 25px; font-weight: 700; line-height: 1.28; text-wrap: balance; }
  h1 em { font-style: normal; color: #ffd45a; font-weight: 800; }
  .barza { position: absolute; left: 50%; bottom: 22px; margin-left: -120px; }
  .banc { position: absolute; width: 520px; max-width: none; left: 50%; margin-left: -260px; bottom: -62px; }
  .ciel::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 64px; background: linear-gradient(transparent, var(--bg)); }
  .tb { flex: 1; display: grid; grid-template-columns: 1fr 74px 84px; align-content: start; padding: 0 20px; }
  .tb > * { min-height: 46px; display: flex; align-items: center; justify-content: center; font-size: 16px; }
  .l { justify-content: flex-start !important; font-weight: 600; }
  .h { font-size: 15px; font-weight: 700; color: var(--text-2); }
  .p { background: color-mix(in srgb, #7c4dcc 11%, var(--bg)); color: #6a3fbb; }
  .p.h { border-radius: 16px 16px 0 0; }
  .p:last-child { border-radius: 0 0 16px 16px; }
  .g { color: var(--text-2); }
  .v { font-weight: 800; font-size: 17px; }
  .g .v { font-weight: 700; }
  .p .v { color: var(--text); }
  .non { width: 14px; height: 2.5px; border-radius: 2px; background: #a89a84; }
  .pied { flex: none; padding: 16px 20px calc(18px + env(safe-area-inset-bottom)); }
</style>
