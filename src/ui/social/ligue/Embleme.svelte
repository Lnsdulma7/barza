<script lang="ts">
  import { t } from '../../../i18n'
  import type { RangId } from '../../../engine/social'
  import { emblemeSvg } from './embleme'

  let { rang, largeur = 120, grise = false }: { rang: RangId; largeur?: number; grise?: boolean } = $props()
  let svg = $derived(emblemeSvg(rang, largeur, grise, t('socialLigue.rangImage', { rang: t(`socialLigue.rang.${rang}`) })))
</script>

<!-- SVG fabriqué par l'app, sans aucune saisie. -->
<span class="embleme">{@html svg}</span>
