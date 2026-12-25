<script lang="ts">
  // L'étiquette « Plus » : la même que « IA » (voir Etiquette.svelte).
  import { t } from '../i18n'
  import Etiquette from './Etiquette.svelte'
  let { taille }: { taille?: string } = $props()
</script>

<Etiquette {taille}>{t('plus.etiquette')}</Etiquette>
