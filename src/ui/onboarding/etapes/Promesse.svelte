<script lang="ts">
  // Écran 7 : « Dans un mois, tu pourras… » selon les raisons ET le niveau ressenti, puis le frère de Barza.
  import { t } from '../../../i18n'
  import { msg } from '../../../i18n/lazy'
  import { bandeDe, capacites, type RaisonChoix } from '../../../engine/parcours'
  import type { Ressenti } from '../../../engine/placement'
  import Cigogne from '../../Cigogne.svelte'
  import Haut from './Haut.svelte'
  import Bulle from './Bulle.svelte'
  import etoile from '../../../assets/icones/parcours/etoile-origami.svg'

  let { etape, total, raisons, ressenti, onretour, onsuite }: { etape: number; total: number; raisons: RaisonChoix[]; ressenti: Ressenti; onretour: () => void; onsuite: () => void } = $props()
  const lignes = $derived(capacites(raisons).map((c) => `parcours.cap.${c}.${bandeDe(ressenti)}`))
</script>

<div class="ob">
  <Haut {etape} {total} {onretour} />
  <Bulle texte={t('parcours.promesse.titre')} humeur="encourage" />
  <ul class="fil">
    {#each lignes as k}
      <li><img src={etoile} alt="" /><b>{msg(`${k}.t`)}</b><span>{msg(`${k}.s`)}</span></li>
    {/each}
  </ul>
  <div class="frere">
    <Cigogne humeur="fiere" taille={80} />
    <b>{t('parcours.promesse.frere')}</b>
  </div>
  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onsuite}>{t('parcours.continuer')}</button></div>
</div>

<style>
  .fil { list-style: none; margin: 12px 0; padding: 0 0 0 40px; position: relative; display: flex; flex-direction: column; gap: 14px; }
  .fil::before { content: ''; position: absolute; left: 13px; top: 10px; bottom: 10px; border-left: 2px dotted #d9b26a; }
  .fil li { position: relative; display: flex; flex-direction: column; gap: 2px; }
  .fil img { position: absolute; left: -40px; top: -3px; width: 28px; height: 28px; filter: drop-shadow(0 2px 0 #b07a1f); }
  .fil b { font-size: 15px; font-weight: 800; }
  .fil span { font-size: 13px; color: var(--text-2); }
  .frere { display: flex; align-items: center; gap: 12px; background: #e6f0fa; border: 2px solid #a9c4e6; border-radius: 18px; padding: 8px 14px; }
  .frere b { font-size: 17px; font-weight: 800; color: #1d3a66; line-height: 1.3; }
</style>
