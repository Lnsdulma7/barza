<script lang="ts">
  // Retirer un compte de la liste de ce téléphone (il n'est pas supprimé).
  import { t } from '../../i18n'
  import { compte } from './etat.svelte'
  import Haut from './Haut.svelte'
  import Ligne from './Ligne.svelte'
  import { lireNav } from './nav'
  import { oublierCompte } from './service'
  const nav = lireNav()
  const revenir = () => nav.aller(compte.connus.length ? 'retour' : 'entree')
  function oublier(email: string) {
    oublierCompte(email)
    if (!compte.connus.length) revenir()
  }
</script>

<div class="cpt">
  <Haut titre={t('compte.gerer.titre')} onretour={revenir} />
  {#each compte.connus as c (c.email)}
    <div class="card ligne"><Ligne compte={c} /><button class="lien" onclick={() => oublier(c.email)} aria-label={t('compte.gerer.retirerAria', { email: c.email })}>{t('compte.gerer.retirer')}</button></div>
  {/each}
  <p class="aide">{t('compte.gerer.aide')}</p>
</div>

<style>.ligne { display: flex; align-items: center; gap: 14px; }</style>
