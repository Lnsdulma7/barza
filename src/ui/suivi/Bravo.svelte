<script lang="ts">
  // Trois messages prêts : pas de messagerie.
  import { t } from '../../i18n'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import { go } from '../router.svelte'
  import { suivi } from './etat.svelte'
  import { ENFANTS } from './exemples'

  const nom = ENFANTS.lina.nom
  const MESSAGES = ['jours', 'progres', 'controle'] as const
  let choisi = $state<(typeof MESSAGES)[number]>('jours')
  const envoyer = () => {
    suivi.envoye = true
    go('profil', 'suivi')
  }
</script>

<SubHead title={t('suivi.bravo.titre')} back="#/profil/suivi" />
<p class="bulle">{t(`suivi.bravo.${choisi}`)}</p>
<div class="barza"><Cigogne humeur="contente" taille={130} accessoire={null} /></div>
<div class="card liste" role="radiogroup" aria-label={t('suivi.bravo.message')}>
  {#each MESSAGES as m (m)}
    <label class="ligne"><b>{t(`suivi.bravo.${m}`)}</b><input type="radio" class="sq" name="bravo" value={m} bind:group={choisi} /></label>
  {/each}
</div>
<button class="btn block" onclick={envoyer}>{t('suivi.bravo.envoyer', { nom })}</button>

<style>
  .bulle { margin: 0; align-self: center; padding: 10px 16px; border-radius: 14px; border: 1px solid var(--line); background: var(--surface); font-weight: 700; text-align: center; }
  .barza { display: flex; justify-content: center; }
</style>
