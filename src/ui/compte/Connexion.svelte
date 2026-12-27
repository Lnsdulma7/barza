<script lang="ts">
  // Connexion ou création : la même page, la création demande aussi le prénom. Pas de mot de passe (choix de Léo) : un code par e-mail.
  import { t } from '../../i18n'
  import { emailValide } from '../../engine/compte'
  import Cigogne from '../Cigogne.svelte'
  import Champ from './Champ.svelte'
  import { saisie } from './etat.svelte'
  import Haut from './Haut.svelte'
  import Marques from './Marques.svelte'
  import { lireNav } from './nav'
  import { continuerAvec, demanderCode } from './service'

  let { creer = false }: { creer?: boolean } = $props()
  const nav = lireNav()
  let pret = $derived(emailValide(saisie.email) && (!creer || saisie.prenom.trim() !== ''))

  async function envoyer(e: SubmitEvent) {
    e.preventDefault()
    if (!pret) return
    saisie.depuis = creer ? 'creer' : 'connexion'
    await demanderCode(saisie.email)
    nav.aller('code')
  }
  async function marque(m: 'google' | 'apple') {
    await continuerAvec(m, creer ? saisie.prenom : '')
    nav.fini()
  }
</script>

<form class="cpt" onsubmit={envoyer} novalidate>
  <Haut titre={t(creer ? 'compte.creer.titre' : 'compte.connexion.titre')} onretour={() => (nav.premier && !creer ? nav.sortir() : nav.aller('entree'))} />
  {#if creer}
    <div class="barza"><Cigogne humeur="encourage" taille={112} accessoire={null} /></div>
    <p class="aide fort">{t('compte.creer.accroche')}</p>
  {/if}
  <div class="champs">
    {#if creer}<Champ bind:valeur={saisie.prenom} nom={t('compte.prenom')} remplissage="given-name" />{/if}
    <Champ bind:valeur={saisie.email} nom={t('compte.email')} type="email" remplissage="email" />
  </div>
  <button class="btn block" type="submit" disabled={!pret}>{t('compte.connexion.recevoir')}</button>
  <p class="aide">{t('compte.connexion.aide')}</p>
  <div class="bas"><div class="ou">{t('compte.connexion.ou')}</div><Marques onchoix={marque} /></div>
</form>

<style>
  .fort { font-size: 17px; font-weight: 600; color: var(--text); }
  /* Petit téléphone : tout tient sans défiler. */
  @media (max-height: 700px) {
    .barza { height: 72px; }
    .barza :global(> *) { zoom: .64; }
    form { gap: 10px; }
    form .bas { padding-top: 8px; gap: 8px; }
  }
</style>
