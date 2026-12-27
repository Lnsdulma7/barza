<script lang="ts">
  // Pages du compte : #/profil/compte et ses sous-pages.
  import './compte.css'
  import Page from './Page.svelte'
  import Entree from './Entree.svelte'
  import Connexion from './Connexion.svelte'
  import Code from './Code.svelte'
  import Creer from './Creer.svelte'
  import Retour from './Retour.svelte'
  import Supprimer from './Supprimer.svelte'
  import Choisir from './Choisir.svelte'
  import Gerer from './Gerer.svelte'
  let { page }: { page: string } = $props()
  let [nom, arg] = $derived(page.split('/'))
</script>

{#if nom === 'entree'}<Entree />{:else if nom === 'connexion'}<Connexion variante={arg} />{:else if nom === 'code'}<Code />{:else if nom === 'creer'}<Creer />
{:else if nom === 'retour'}<Retour depart={arg === 'depart'} />{:else if nom === 'gerer'}<Gerer />{:else if nom === 'supprimer'}<Supprimer />{:else if nom === 'choisir'}<Choisir />{:else}<Page feuille={nom === 'feuille'} />{/if}
