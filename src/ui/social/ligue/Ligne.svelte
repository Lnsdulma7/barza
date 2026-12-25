<script lang="ts">
  import { t } from '../../../i18n'
  import type { Joueur } from '../../../engine/social'
  import Avatar from '../Avatar.svelte'
  import { nombre } from './nombre'

  let { joueur, place }: { joueur: Joueur; place: number } = $props()
</script>

<li class="li cl" class:moi={joueur.moi} data-id={joueur.id}>
  <span class="no" class:m1={place === 1} class:m2={place === 2} class:m3={place === 3}>{place}</span>
  <Avatar foulard={joueur.couleur} />
  <span class="g">
    <b>{joueur.nom}</b>
    {#if joueur.jour}<small>{t('socialLigue.aujourdhui', { xp: nombre(joueur.jour) })}</small>{/if}
  </span>
  <span class="xp">{t('socialLigue.xp', { xp: nombre(joueur.xp) })}</span>
</li>
