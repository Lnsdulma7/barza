<script lang="ts">
  // H1 · cœur perdu : « −1 » discret dans la correction et le nombre de cœurs restants.
  import { t } from '../../i18n'
  import { onMount } from 'svelte'
  import { objetIcon } from './store'
  import { haptic } from '../sfx'
  let { reste }: { reste: number } = $props()
  // v0.16.3 : le cœur perdu se sent (remplace la vibration de l'erreur par un motif plus lourd).
  onMount(() => { const timer = setTimeout(() => void haptic('coeur'), 200); return () => clearTimeout(timer) })
</script>

<span class="perte" role="status">
  <span class="moins"><img src={objetIcon('coeur-vide')} alt="" width="16" height="16" />−1</span>
  <span class="muted">{reste > 0 ? t('perteCoeur.reste', { n: reste }) : t('perteCoeur.plus')}</span>
</span>

<style>
  .perte { display: flex; align-items: center; gap: 10px; font-size: 13px; }
  .moins { display: inline-flex; align-items: center; gap: 4px; color: var(--accent); font-weight: 700; }
  img { image-rendering: pixelated; }
</style>
