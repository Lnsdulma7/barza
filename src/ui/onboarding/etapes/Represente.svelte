<script lang="ts">
  // Écran 6 : ce que le rythme choisi représente en une semaine. Les chiffres viennent du moteur (engine/minutes.ts).
  import { t } from '../../../i18n'
  import { semaine } from '../../../engine/parcours'
  import type { Minutes } from '../../../engine/minutes'
  import Haut from './Haut.svelte'
  import Bulle from './Bulle.svelte'

  let { etape, total, minutes, onretour, onsuite }: { etape: number; total: number; minutes: Minutes; onretour: () => void; onsuite: () => void } = $props()
  const s = $derived(semaine(minutes))
</script>

<div class="ob">
  <Haut {etape} {total} {onretour} />
  <Bulle texte={t('parcours.represente.titre', { min: minutes })} />
  <div class="chiffres">
    <div class="ch"><b>{s.mots}</b><span>{t('parcours.represente.mots')}</span></div>
    <div class="ch"><b>{s.scenes}</b><span>{t('parcours.represente.scenes')}</span></div>
    <!-- Pas de ligne « à voix haute » tant que l'oral est fermé (engine/offre.ts). -->
    {#if s.phrases}<div class="ch"><b>{s.phrases}</b><span>{t('parcours.represente.phrases')}</span></div>{/if}
  </div>
  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onsuite}>{t('parcours.continuer')}</button></div>
</div>

<style>
  .chiffres { background: var(--surface); border: 1.5px solid var(--line); border-radius: 18px; padding: 4px 16px; }
  .ch { display: flex; align-items: center; gap: 16px; min-height: 72px; }
  .ch + .ch { box-shadow: inset 0 1px 0 var(--line); }
  .ch b { display: grid; place-items: center; width: 56px; height: 56px; flex: none; border-radius: 16px; background: color-mix(in srgb, var(--ocre) 14%, transparent); font-family: var(--font-title); font-size: 26px; font-weight: 800; color: var(--ocre); }
  .ch span { flex: 1; font-size: 15px; font-weight: 600; }
</style>
