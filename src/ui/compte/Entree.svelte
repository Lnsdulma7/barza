<script lang="ts">
  // « Tu as déjà un compte ? » : ouverte depuis le Profil et depuis « Ajouter un autre compte ».
  import { t } from '../../i18n'
  import { compte } from './etat.svelte'
  import Haut from './Haut.svelte'
  import { lireNav } from './nav'
  import Salut from './Salut.svelte'
  const nav = lireNav()
</script>

<div class="cpt">
  <Haut onretour={() => (compte.connus.length ? nav.aller('retour') : nav.sortir())} />
  <div class="centre">
    <Salut />
    <h2>{t('compte.entree.deja')}</h2>
    <button class="btn block" onclick={() => nav.aller('connexion')}>{t('compte.entree.connecter')}</button>
    <div class="trait"></div>
    <h2>{t('compte.entree.nouveau')}</h2>
    <button class="btn secondary block" onclick={() => nav.aller('creer')}>{t('compte.entree.creer')}</button>
    {#if !nav.premier}<p class="aide">{t('compte.entree.aide')}</p>{/if}
  </div>
</div>
