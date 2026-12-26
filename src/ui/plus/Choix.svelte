<script lang="ts">
  // Choix de l'abonnement, avec les prix (maquette validée le 2026-12-25). Un seul bouton : « Essaie pour 0 € », qui ouvre la page de paiement du store.
  // Le montant facturé reste le plus visible, avec la date du premier paiement (règle d'Apple pour les essais).
  import { t } from '../../i18n'
  import { localeOf, tSplit } from '../../i18n/helpers'
  import { acheter, finEssai, FORMULES, ORDRE_FORMULES, prixParMois, type Formule } from '../../engine/abonnement'
  import { PLUS_OUVERT } from '../../engine/offre'
  import { go } from '../router.svelte'
  import Plus from '../Plus.svelte'
  import Retour from './Retour.svelte'
  import { parcours } from './parcours.svelte'
  import { abonnement } from './actif.svelte'
  import { souscrire } from './souscrire'

  /** Déjà abonné : on change de formule, sans nouvel essai ni page de bienvenue. */
  const actuelle = abonnement.formule
  const change = actuelle !== undefined

  const euros = (n: number) => new Intl.NumberFormat(localeOf(), { style: 'currency', currency: 'EUR' }).format(n)
  const date = new Intl.DateTimeFormat(localeOf(), { day: 'numeric', month: 'long' }).format(finEssai(new Date()))
  let formule = $state<Formule>(parcours.formule)
  let indisponible = $state(false)
  let envoi = $state(false)
  const periode = (f: Formule) => t(FORMULES[f].periode === 'an' ? 'plus.choix.parAn' : 'plus.choix.parMoisCourt')
  let legal = $derived(t(change ? 'plus.choix.legalChange' : 'plus.choix.legal', { prix: euros(FORMULES[formule].prix), periode: periode(formule) }))

  const NOMS = { annuel: tSplit('plus.choix.annuel', 'plus'), mensuel: tSplit('plus.choix.mensuel', 'plus') }
  const SOUS: Record<Formule, () => string> = {
    annuel: () => t('plus.choix.parMois', { prix: euros(prixParMois('annuel')) }),
    mensuel: () => t('plus.choix.renouvele'),
    famille: () => t('plus.choix.jusqua'),
  }

  async function essayer() {
    if (envoi) return
    envoi = true
    parcours.formule = formule
    try {
      // Vente fermée : aperçu du parcours, on passe à la suite sans rien acheter.
      const achat = PLUS_OUVERT ? await acheter(formule) : 'ok'
      if (achat === 'ok') {
        await souscrire(formule)
        go('accueil', change ? 'plus' : 'plus/bienvenue')
      } else indisponible = true
    } catch {
      indisponible = true
    } finally {
      envoi = false
    }
  }
</script>

<div class="etape">
  <div class="corps">
    <Retour vers={change ? '#/accueil/plus' : '#/accueil/plus/compare'} />
    <h1>{t(change ? 'plus.choix.changer' : 'plus.choix.titre')}</h1>
    <div class="choix" role="radiogroup" aria-label={t('plus.choix.aria')}>
      {#each ORDRE_FORMULES as f}
        <label class="cj sq-row">
          <span class="g">
            <b>{#if f === 'famille'}{t('plus.choix.famille')}{:else}{NOMS[f][0]}<Plus taille="15px" />{NOMS[f][1]}{/if}</b>
            <small>{change && f === actuelle ? t('plus.page.actuelle') : SOUS[f]()}</small>
          </span>
          <span class="pr"><b>{euros(FORMULES[f].prix)}</b><small>{periode(f)}</small></span>
          <input type="radio" class="sq" name="formule" value={f} bind:group={formule} />
        </label>
      {/each}
    </div>
    {#if !change}<div class="zero">
      <div><span>{t('plus.choix.aujourdhui')}</span><b>{euros(0)}</b></div>
      <div><span>{t('plus.choix.le', { date })}</span><b>{euros(FORMULES[formule].prix)}</b></div>
    </div>{/if}
    <p class="info" role="status">{indisponible ? t('plus.choix.indisponible') : PLUS_OUVERT ? '' : t('plus.choix.apercu')}</p>
  </div>
  <div class="pied">
    <button class="btn block" onclick={essayer} disabled={envoi || formule === actuelle}>{t(change ? 'plus.page.choisir' : 'plus.choix.essayer')}</button>
    <p class="leg">{legal}</p>
    <p class="leg">{t('plus.resilie')}</p>
    <div class="links"><button>{t('plus.choix.restaurer')}</button><button>{t('plus.choix.conditions')}</button><button>{t('plus.choix.confidentialite')}</button></div>
  </div>
</div>

<style>
  .etape { display: flex; flex-direction: column; }
  .corps { flex: 1; }
  h1 { margin: 2px 0 18px; font-size: 28px; font-weight: 700; line-height: 1.25; }
  .choix { display: flex; flex-direction: column; gap: 10px; }
  .cj { display: flex; align-items: center; gap: 12px; min-height: 80px; padding: 11px 16px; background: var(--surface); border: 2px solid var(--card-line, var(--line)); border-radius: 18px; cursor: pointer; }
  .g { flex: 1; min-width: 0; }
  .g b { display: block; font-size: 17px; font-weight: 700; line-height: 1.35; }
  .g small, .pr small { display: block; font-size: 14px; color: var(--text-2); line-height: 1.4; }
  .pr { text-align: right; }
  .pr b { font-size: 21px; font-weight: 800; white-space: nowrap; }
  .zero { margin-top: 22px; padding: 4px 16px; border-radius: 18px; background: var(--surface-2); }
  .zero div { display: flex; justify-content: space-between; align-items: center; min-height: 46px; font-size: 16px; }
  .zero div + div { border-top: 1px solid var(--line); }
  .zero b { font-weight: 800; }
  .info { margin: 14px 0 0; min-height: 1.4em; font-size: 15px; color: var(--text-2); text-align: center; }
  .pied { display: flex; flex-direction: column; gap: 10px; padding-top: 16px; }
  .leg { margin: 0; font-size: 14px; line-height: 1.45; text-align: center; white-space: pre-line; text-wrap: balance; }
  .leg + .leg { color: var(--text-2); }
  .links { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 4px; }
  .links button { background: none; border: 0; font: inherit; font-size: 14px; color: var(--text-2); text-decoration: underline; text-underline-offset: 3px; min-height: 44px; padding: 0 8px; cursor: pointer; }
</style>
