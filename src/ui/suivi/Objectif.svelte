<script lang="ts">
  // L'objectif se choisit ensemble, en jours, jamais en minutes.
  import { t } from '../../i18n'
  import SubHead from '../progress/SubHead.svelte'
  import { go } from '../router.svelte'
  import { suivi } from './etat.svelte'
  import { ENFANTS } from './exemples'

  const nom = ENFANTS.lina.nom
  let jours = $state(suivi.propose ?? suivi.objectif)
  const proposer = () => {
    suivi.propose = jours === suivi.objectif ? undefined : jours
    suivi.envoye = true
    go('profil', 'suivi')
  }
</script>

<SubHead title={t('suivi.objectif.titre')} back="#/profil/suivi" />
<h2 class="centre">{t('suivi.objectif.question')}</h2>
<div class="choix" role="group" aria-label={t('suivi.objectif.question')}>
  {#each [2, 3, 4, 5, 6] as n (n)}
    <button aria-pressed={jours === n} onclick={() => (jours = n)}>{n}</button>
  {/each}
</div>
<p class="note centre">{t('suivi.objectif.accord', { nom })}</p>
<button class="btn block" onclick={proposer}>{t('suivi.objectif.proposer', { n: jours })}</button>

<style>
  .choix { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .choix button { min-height: 56px; border-radius: 12px; border: 2px solid var(--line); background: var(--surface); color: var(--text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
  .choix button[aria-pressed='true'] { border-color: #3f8d57; background: color-mix(in srgb, #3f8d57 16%, transparent); }
</style>
