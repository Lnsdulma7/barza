<script lang="ts">
  import { t } from '../../i18n'
  import Haut from './Haut.svelte'
  import Portrait from './Portrait.svelte'
  const connus = [{ prenom: 'Léo', email: 'leo@exemple.fr' }]
</script>

<div class="cpt">
  <Haut titre={t('compte.gerer.titre')} retour="#/profil/compte/retour" />
  {#each connus as c}
    <div class="card ligne"><Portrait /><span class="grow"><b>{c.prenom}</b><span>{c.email}</span></span><button class="lien">{t('compte.gerer.retirer')}</button></div>
  {/each}
  <p class="aide">{t('compte.gerer.aide')}</p>
</div>

<style>
  .ligne { display: flex; align-items: center; gap: 14px; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; } .grow span { font-size: 14px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; }
</style>
