<script lang="ts">
  // Page « Abonnement » : une carte par formule (Plus, Famille, Gratuit), dans l'esprit de la page de Duolingo (maquette validée le 2026-12-25).
  // Si le parcours n'est pas accessible, les cartes disent « Bientôt disponible » : aucun bouton. En aperçu, les boutons mènent au parcours (aucun paiement).
  import { tick } from 'svelte'
  import { t } from '../../i18n'
  import { tSplit } from '../../i18n/helpers'
  import { PLUS_OUVERT, PLUS_PARCOURS_ACCESSIBLE as OUVERT } from '../../engine/offre'
  import { go } from '../router.svelte'
  import { reducedMotion } from '../fx/confetti'
  import { allySprite } from '../voyage/assets'
  import { cigogneUrl } from '../cigogne-url'
  import Plus from '../Plus.svelte'
  import BarzaFilm from './BarzaFilm.svelte'
  import { parcours } from './parcours.svelte'
  import { abonnement, barreDecouverte } from './actif.svelte'
  import { seDesabonner, souscrire } from './souscrire'
  import type { Formule } from '../../engine/abonnement'

  const essayer = (formule: Formule) => {
    parcours.formule = formule
    go('accueil', 'plus/rappel')
  }
  // Déjà abonné : pas de nouvel essai, on va droit au choix de la formule.
  const changer = (formule: Formule) => {
    parcours.formule = formule
    go('accueil', 'plus/choisir')
  }
  // Un seul appui, sans page pour retenir : c'est la promesse « en 1 clic » (décision de Léo, 2026-12-25).
  let desabonne = $state(false)
  /** Formule quittée à l'instant, pour revenir sur un appui par erreur. */
  let quittee = $state<Formule>()
  let etat = $state<HTMLElement>()
  async function arreter() {
    quittee = abonnement.formule
    await seDesabonner()
    desabonne = true
    await tick()
    etat?.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })
    etat?.focus({ preventScroll: true })
  }
  // Aperçu seulement : à l'ouverture de la vente, reprendre un abonnement passera par le store.
  async function reprendre() {
    if (!quittee) return
    await souscrire(quittee)
    barreDecouverte()
    desabonne = false
  }
  let plusChoisi = $derived(abonnement.formule === 'annuel' || abonnement.formule === 'mensuel')
  let familleChoisie = $derived(abonnement.formule === 'famille')
  const [toutAvant, toutApres] = tSplit('plus.avantages.toutPlus', 'plus')
  const AVANTAGES_PLUS = ['conversation', 'textes', 'coeurs', 'langues', 'examens', 'parents'] as const
  const AVANTAGES_GRATUIT = ['lecons', 'guidees', 'coeursGratuit', 'deuxLangues', 'unExamen', 'sansPub'] as const
</script>

{#snippet offre(choisie: boolean)}
  {#if choisie}<p class="pp">{t(abonnement.formule === 'mensuel' ? 'plus.page.mensuelle' : 'plus.page.annuelle')}</p>
  {:else if !OUVERT}<p class="pp">{t('plus.page.bientot')}</p>
  {:else if !abonnement.actif}<p class="pp">{t('plus.page.essai')}</p>{/if}
{/snippet}
{#snippet bouton(choisie: boolean, formule: Formule, secondaire: boolean)}
  {#if choisie}
    <p class="act">{t('plus.page.actuelle')}</p>
    {#if abonnement.formule === 'mensuel'}<button class="btn block secondary suite" onclick={() => changer('annuel')}>{t('plus.page.versAnnuel')}</button>
    {:else if abonnement.formule === 'annuel'}<button class="btn block secondary suite" onclick={() => changer('mensuel')}>{t('plus.page.versMensuel')}</button>{/if}
    <button class="btn block secondary stop" onclick={arreter}>{t('plus.page.desabonner')}</button>
  {:else if abonnement.actif}
    <button class="btn block secondary" onclick={() => changer(formule)}>{t('plus.page.choisir')}</button>
  {:else if OUVERT}
    <button class="btn block" class:secondary={secondaire} onclick={() => essayer(formule)}>{t('plus.page.essayer')}</button>
  {/if}
{/snippet}
{#snippet coche()}<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{/snippet}

<div class="abo">
  <div class="tt">
    <h1>{t('plus.page.titre')}</h1>
    <a class="x" href="#/accueil" aria-label={t('plus.fermer')}><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></a>
  </div>
  <h2 class="sous">{t('plus.page.comparer')}</h2>

  <section class="ab reco" class:choisie={plusChoisi}>
    {#if !abonnement.actif}<div class="ruban">{t('plus.page.recommande')}</div>{/if}
    <div class="in">
      <h3><Plus taille="24px" /></h3>
      {@render offre(plusChoisi)}
      <div class="img film"><BarzaFilm taille={128} /></div>
      <ul>
        {#each AVANTAGES_PLUS as a}<li>{@render coche()}<span>{t(`plus.avantages.${a}`)}</span></li>{/each}
      </ul>
      {@render bouton(plusChoisi, 'annuel', false)}
      {#if OUVERT && !abonnement.actif}<p class="res">{t('plus.resilie')}</p>{/if}
    </div>
  </section>

  <section class="ab" class:choisie={familleChoisie}>
    <div class="in">
      <h3>{t('plus.page.famille')}</h3>
      {@render offre(familleChoisie)}
      <div class="img">
        <span class="av av1"><img src={allySprite('bunica', 'content')} alt="" /></span>
        <span class="av av2"><img src={allySprite('nicu', 'content')} alt="" /></span>
        <span class="av av3" role="img" aria-label={t('plus.avantages.autres', { n: 4 })}>+4</span>
      </div>
      <ul>
        <li>{@render coche()}<span>{toutAvant}<Plus taille="13px" />{toutApres}</span></li>
        <li>{@render coche()}<span>{t('plus.avantages.personnes')}</span></li>
        <li>{@render coche()}<span>{t('plus.avantages.chacun')}</span></li>
      </ul>
      {@render bouton(familleChoisie, 'famille', true)}
    </div>
  </section>

  <section class="ab">
    <div class="in">
      <h3>{t('plus.page.gratuit')}</h3>
      <div class="img gratuit"><img src={cigogneUrl('fiere')} alt="" /></div>
      <ul>
        {#each AVANTAGES_GRATUIT as a}<li>{@render coche()}<span>{t(`plus.avantages.${a}`)}</span></li>{/each}
      </ul>
      {#if !abonnement.actif}<p class="act">{t('plus.page.actuelle')}</p>{/if}
      {#if desabonne && !abonnement.actif}<p class="fait" role="status" tabindex="-1" bind:this={etat}>{t('plus.page.desabonne')}</p>
        {#if !PLUS_OUVERT}<button class="annuler" onclick={reprendre}>{t('plus.page.annuler')}</button>{/if}{/if}
    </div>
  </section>
</div>

<style>
  .abo { display: flex; flex-direction: column; }
  .tt { display: flex; justify-content: space-between; align-items: center; }
  .tt h1 { margin: 0; font-size: 28px; font-weight: 700; line-height: 1.2; }
  .x { width: 44px; height: 44px; margin-right: -10px; display: grid; place-items: center; color: var(--text-2); }
  .sous { margin: 10px 0 12px; font-size: 17px; font-weight: 700; color: var(--text-2); }
  .ab { background: var(--surface); border: 1px solid var(--card-line, var(--line)); border-radius: 18px; overflow: hidden; margin-bottom: 16px; }
  .ruban { background: #7c4dcc; color: #fff; font-weight: 800; font-size: 15px; padding: 8px 18px; }
  .in { padding: 18px; position: relative; }
  h3 { margin: 0; font-size: 22px; font-weight: 700; line-height: 1.3; }
  .pp { margin: 4px 0 0; font-size: 15px; line-height: 1.45; color: var(--text-2); }
  ul { list-style: none; margin: 14px 0 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
  .reco ul { margin-top: 30px; }
  /* Sans ligne sous le nom, la liste descend d'autant : elle ne passe pas sous l'image. */
  h3 + .img:not(.gratuit) + ul { margin-top: 40px; }
  .reco h3 + .img + ul { margin-top: 56px; }
  li { display: flex; gap: 10px; font-size: 16px; font-weight: 500; line-height: 1.4; }
  li :global(svg) { color: var(--juste); flex: none; }
  .in :global(.btn) { margin-top: 18px; }
  .res { margin: 12px 0 0; font-size: 14px; line-height: 1.45; color: var(--text-2); text-align: center; text-wrap: balance; }
  .act { margin: 18px 0 0; min-height: 44px; display: grid; place-items: center; font-size: 15px; font-weight: 700; color: var(--text-2); }
  .in :global(.btn.suite) { margin-top: 0; }
  /* Plus discret que « Choisir cette formule », pour ne pas les confondre. */
  .in :global(.btn.stop) { margin-top: 10px; color: var(--text-2); box-shadow: inset 0 0 0 1px var(--line); }
  .act + :global(.btn.stop) { margin-top: 0; }
  .choisie { background: color-mix(in srgb, #7c4dcc 8%, var(--surface)); }
  .annuler { display: block; margin: 2px auto 0; min-height: 44px; padding: 0 14px; border: 0; background: none; color: var(--text); font: inherit; font-size: 15px; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .fait { margin: 0; font-size: 15px; line-height: 1.45; color: var(--text-2); text-align: center; text-wrap: balance; }
  .fait:focus { outline: none; }
  .img { position: absolute; right: 10px; top: 8px; width: 120px; height: 112px; }
  .img.film { right: 6px; top: 2px; }
  .gratuit img { position: absolute; right: 6px; top: 4px; height: 98px; }
  .av { position: absolute; border-radius: 50%; overflow: hidden; background: color-mix(in srgb, #7c4dcc 14%, var(--surface)); display: grid; place-items: center; }
  .av img { position: absolute; width: 150%; left: -25%; top: -22%; }
  .av1 { width: 68px; height: 68px; left: 0; top: 10px; }
  .av2 { width: 56px; height: 56px; right: 0; top: 52px; }
  .av2 img { top: -26%; }
  .av3 { width: 42px; height: 42px; right: 6px; top: 2px; font-weight: 800; font-size: 15px; color: color-mix(in srgb, #7c4dcc 65%, var(--text)); }
</style>
