<script lang="ts">
  // Page Social (maquettes validées par Léo) : #/social (Amis), #/social/ligue et leurs sous-écrans.
  // Les comptes n'existent pas encore : tout se parcourt en aperçu, avec des joueurs d'exemple.
  import { isAmi } from '../../engine/social-exemples'
  import { SOCIAL_APERCU, SOCIAL_OUVERT } from '../../engine/offre'
  import Debut from './Debut.svelte'
  import Defi, { type EtatDefi } from './Defi.svelte'
  import { etat } from './etat.svelte'
  import Inviter from './Inviter.svelte'
  import Entree from './ligue/Entree.svelte'
  import FinSemaine from './ligue/FinSemaine.svelte'
  import Ligue from './ligue/Ligue.svelte'
  import Rangs from './ligue/Rangs.svelte'
  import Amis from './nid/Amis.svelte'
  import Pseudo from './Pseudo.svelte'
  import Vide from './Vide.svelte'
  import Bientot from './Bientot.svelte'
  import './style/base.css'
  import './style/nid.css'
  import './style/ligue.css'
  import './style/fin.css'

  let { sub }: { sub: string } = $props()
  let [page, arg] = $derived(sub.split('/'))
  const MOMENTS: readonly string[] = ['defi', 'attente', 'reussi', 'manque'] satisfies EtatDefi[]
</script>

<div class="social">
  {#if !SOCIAL_OUVERT && !SOCIAL_APERCU}
    <Bientot />
  {:else if page === 'ligue'}
    {#if etat.ligue}<Ligue />{:else}<Entree />{/if}
  {:else if page === 'rangs'}
    <Rangs />
  {:else if page === 'montee' || page === 'descente'}
    {#key page}<FinSemaine sens={page} />{/key}
  {:else if page === 'pseudo'}
    <Pseudo ligue={arg === 'ligue'} />
  {:else if page === 'inviter'}
    <Inviter />
  {:else if MOMENTS.includes(page) && arg && isAmi(arg)}
    <Defi ami={arg} moment={page as EtatDefi} />
  {:else if !etat.pseudo}
    <Debut />
  {:else if !etat.amis}
    <Vide />
  {:else}
    <Amis />
  {/if}
</div>
