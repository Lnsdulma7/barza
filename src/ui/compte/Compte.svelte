<script lang="ts">
  // Pages du compte. Depuis le Profil, l'adresse suit (#/profil/compte/…) ; au premier lancement, `aller` change de page sur place.
  import './compte.css'
  import { untrack } from 'svelte'
  import { compte } from './etat.svelte'
  import Choisir from './Choisir.svelte'
  import Code from './Code.svelte'
  import Connexion from './Connexion.svelte'
  import Entree from './Entree.svelte'
  import Gerer from './Gerer.svelte'
  import Page from './Page.svelte'
  import Retour from './Retour.svelte'
  import Supprimer from './Supprimer.svelte'
  import { poserNav, type NavCompte } from './nav'

  let { page, nav }: { page: string; nav: NavCompte } = $props()
  poserNav(untrack(() => nav))
  /** « Mon compte », la suppression et le choix n'ont de sens que connecté : sinon, la porte d'entrée. */
  let vue = $derived.by(() => {
    // Retour du téléphone juste après la connexion : pas de page de connexion pour quelqu'un de connecté.
    if (compte.actif && !nav.premier) return ['supprimer', 'choisir'].includes(page) ? page : 'compte'
    if (['compte', 'supprimer', 'choisir'].includes(page) && !compte.actif) return compte.connus.length ? 'retour' : 'entree'
    if (['retour', 'depart'].includes(page) && !compte.connus.length) return 'entree'
    return page
  })
</script>

{#if vue === 'connexion'}<Connexion />
{:else if vue === 'creer'}<Connexion creer />
{:else if vue === 'code'}<Code />
{:else if vue === 'retour'}<Retour />
{:else if vue === 'depart'}<Retour depart />
{:else if vue === 'gerer'}<Gerer />
{:else if vue === 'supprimer'}<Supprimer />
{:else if vue === 'choisir'}<Choisir />
{:else if vue === 'compte'}<Page />
{:else}<Entree />{/if}
