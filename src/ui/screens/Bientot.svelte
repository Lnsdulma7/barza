<script lang="ts">
  import { t } from '../../i18n'
  import Cigogne from '../Cigogne.svelte'

  let { titre, contenu, phase }: { titre: string; contenu: string[]; phase: string } = $props()
</script>

<section>
  <h1>{titre}</h1>
  <div class="card center">
    <div class="stage"><Cigogne humeur="endormie" taille={96} /></div>
    <p><strong>{t('apprendre.bientot.bientot')}</strong> · {phase}</p>
  </div>
  <ul>
    {#each contenu as c}<li>{c}</li>{/each}
  </ul>
</section>

<style>
  section { display: grid; gap: 16px; }
  .center { display: grid; justify-items: center; text-align: center; gap: 8px; }
  .stage { display: grid; place-items: center; width: 128px; aspect-ratio: 1; border-radius: 18px; background: #3b2418; }
  .center p { margin: 0; }
  ul { margin: 0; padding-left: 1.2em; color: var(--text-2); }
</style>
