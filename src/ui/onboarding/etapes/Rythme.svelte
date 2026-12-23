<script lang="ts">
  // Écran 5 : rythme (5, 10, 15 ou 30 min). Le premier choix s'applique tout de suite.
  import { t } from '../../../i18n'
  import MinutesChoices from '../../kit/MinutesChoices.svelte'
  import type { Minutes } from '../../../engine/minutes'
  import Haut from './Haut.svelte'
  import Bulle from './Bulle.svelte'

  let { etape, total, valeur = $bindable(), onretour, onsuite }: { etape: number; total: number; valeur: Minutes; onretour: () => void; onsuite: () => void } = $props()
</script>

<div class="ob">
  <Haut {etape} {total} {onretour} />
  <Bulle texte={t('parcours.rythme.titre')} />
  <MinutesChoices bind:value={valeur} name="parcours-minutes" legacy={valeur} />
  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onsuite}>{t('parcours.continuer')}</button></div>
</div>
