<script lang="ts">
  // Après « Essayer » : choisir un rappel 2 ou 3 jours avant la fin de l'essai gratuit (maquette validée le 2026-12-25). Aucun prix ici.
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { dateRappel, enregistrerRappel, finEssai, RAPPELS_JOURS, type RappelJours } from '../../engine/abonnement'
  import { go } from '../router.svelte'
  import BarzaFilm from './BarzaFilm.svelte'
  import Retour from './Retour.svelte'
  import { parcours } from './parcours.svelte'

  const debut = new Date()
  const jour = new Intl.DateTimeFormat(localeOf(), { weekday: 'long', day: 'numeric', month: 'long' })
  const court = new Intl.DateTimeFormat(localeOf(), { day: 'numeric', month: 'long' })
  const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  let rappel = $state<RappelJours>(parcours.rappel)

  function continuer() {
    parcours.rappel = rappel
    enregistrerRappel(rappel)
    go('accueil', 'plus/compare')
  }
</script>

<div class="etape">
  <div class="corps">
    <Retour vers="#/accueil/plus" />
    <div class="haut">
      <BarzaFilm debut={76} taille={128} />
      <h1>{t('plus.rappel.titre')}</h1>
      <p class="sous">{t('plus.rappel.sous')}</p>
    </div>
    <div class="choix" role="radiogroup" aria-label={t('plus.rappel.aria')}>
      {#each RAPPELS_JOURS as j}
        <label class="cj sq-row">
          <span class="g"><b>{t('plus.rappel.avant', { n: j })}</b><small>{majuscule(jour.format(dateRappel(debut, j)))}</small></span>
          <input type="radio" class="sq" name="rappel" value={j} bind:group={rappel} />
        </label>
      {/each}
    </div>
    <ol class="fil" aria-label={t('plus.rappel.frise')}>
      <li class="ok"><i></i><span><b>{t('plus.rappel.aujourdhui')}</b><small>{t('plus.rappel.debut')}</small></span></li>
      <li class="cl"><i></i><span><b>{court.format(dateRappel(debut, rappel))}</b><small>{t('plus.rappel.ton')}</small></span></li>
      <li><i></i><span><b>{court.format(finEssai(debut))}</b><small>{t('plus.rappel.fin')}</small></span></li>
    </ol>
  </div>
  <div class="pied">
    <button class="btn block" onclick={continuer}>{t('plus.rappel.commencer')}</button>
    <p class="res">{t('plus.resilie')}</p>
  </div>
</div>

<style>
  .etape { display: flex; flex-direction: column; min-height: 0; }
  .corps { flex: 1; display: flex; flex-direction: column; }
  .haut { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; margin-top: -6px; }
  h1 { margin: 8px 0 0; font-size: 28px; font-weight: 700; line-height: 1.25; text-wrap: balance; }
  .sous { margin: 0; font-size: 16px; color: var(--text-2); }
  .choix { display: flex; flex-direction: column; gap: 10px; margin-top: 18px; }
  .cj { display: flex; align-items: center; gap: 12px; min-height: 68px; padding: 11px 16px; background: var(--surface); border: 2px solid var(--card-line, var(--line)); border-radius: 18px; cursor: pointer; }
  .g { flex: 1; min-width: 0; }
  .g b { display: block; font-size: 17px; font-weight: 700; line-height: 1.35; }
  .g small { display: block; font-size: 14px; color: var(--text-2); line-height: 1.4; }
  .fil { list-style: none; margin: 26px 0 0; padding: 0; display: flex; flex-direction: column; }
  .fil li { display: flex; gap: 14px; padding-bottom: 20px; position: relative; }
  .fil li:not(:last-child)::before { content: ''; position: absolute; left: 10px; top: 24px; bottom: 0; width: 2px; background: var(--line); }
  .fil i { width: 22px; height: 22px; border-radius: 50%; flex: none; background: var(--surface-2); margin-top: 1px; }
  .fil .ok i { background: #58b83f; }
  .fil .cl i { background: #7c4dcc; }
  .fil b { display: block; font-size: 16px; line-height: 1.35; }
  .fil small { display: block; font-size: 14px; color: var(--text-2); line-height: 1.4; }
  .pied { display: flex; flex-direction: column; gap: 10px; padding-top: 12px; }
  .res { margin: 0; font-size: 14px; line-height: 1.45; color: var(--text-2); text-align: center; text-wrap: balance; }
</style>
