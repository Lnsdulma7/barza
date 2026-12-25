<script lang="ts">
  // Portrait rond : la tête de Barza, au foulard de la personne.
  import type { Foulard } from '../../engine/social'
  import { COULEURS } from './couleurs'
  import { tete } from './images'

  let { foulard }: { foulard: Foulard } = $props()
</script>

<span class="tt" style:--c={COULEURS[foulard]}><img src={tete(foulard)} alt="" /></span>
