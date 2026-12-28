<script lang="ts">
  // Tableau de bord parent, en aperçu : visible seulement avec Plus activé avant l'ouverture de la vente.
  import { PLUS_OUVERT } from '../../engine/offre'
  import { t } from '../../i18n'
  import { abonnement } from '../plus/actif.svelte'
  import { replace } from '../router.svelte'
  import Ajouter from './Ajouter.svelte'
  import Bilans from './Bilans.svelte'
  import Bravo from './Bravo.svelte'
  import Objectif from './Objectif.svelte'
  import Tableau from './Tableau.svelte'
  import './suivi.css'

  let { page }: { page: string } = $props()
  let ouvert = $derived(!PLUS_OUVERT && abonnement.actif)
  // Famille suit jusqu'à 5 enfants, Plus un seul.
  let famille = $derived(abonnement.formule === 'famille')

  $effect(() => {
    if (!ouvert) replace('profil')
  })
</script>

{#if ouvert}
  <section class="suivi">
    <p class="apercu">{t('suivi.apercu')}</p>
    {#if page === 'bravo'}<Bravo />
    {:else if page === 'objectif'}<Objectif />
    {:else if page === 'bilans'}<Bilans {famille} />
    {:else if page === 'ajouter' && famille}<Ajouter />
    {:else}<Tableau {famille} />{/if}
  </section>
{/if}
