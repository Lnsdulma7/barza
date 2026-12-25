<script lang="ts">
  // Pseudo choisi, pas encore d'ami.
  import { t } from '../../i18n'
  import { SOCIAL_APERCU } from '../../engine/offre'
  import BoutonAjouter from './BoutonAjouter.svelte'
  import Entete from './Entete.svelte'
  import { changer } from './etat.svelte'
  import Nid from './nid/Nid.svelte'
  import Onglets from './Onglets.svelte'
</script>

<Entete titre={t('social.titre')}>
  {#snippet action()}<BoutonAjouter />{/snippet}
</Entete>
<Onglets actif="amis" />
<Nid libres />
<div class="corps sous-nid">
  <h2 class="grand espace">{t('socialNid.videTitre')}</h2>
  <p class="gs">{t('socialNid.videTexte')}</p>
  {#if SOCIAL_APERCU}
    <p class="note">{t('social.apercuTexte')}</p>
    <button class="lien" onclick={() => changer({ amis: true })}>{t('socialNid.voirExemple')}</button>
  {/if}
</div>
<div class="pied"><a class="btn block" href="#/social/inviter">{t('socialNid.inviter')}</a></div>
