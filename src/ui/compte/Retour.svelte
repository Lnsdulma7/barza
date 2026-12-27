<script lang="ts">
  // Après une déconnexion : reprendre un compte connu en un geste, en ajouter un, ou continuer sans.
  import { t } from '../../i18n'
  import Cigogne from '../Cigogne.svelte'
  import Portrait from './Portrait.svelte'
  let { depart = false }: { depart?: boolean } = $props()
  const connus = [{ prenom: 'Léo', email: 'leo@exemple.fr' }]
</script>

<div class="cpt">
  <div class="centre">
    <div class="barza"><Cigogne humeur={depart ? 'contente' : 'hourra'} taille={168} accessoire={null} /></div>
    <h2>{t(depart ? 'compte.retour.depart' : 'compte.retour.titre')}</h2>
    {#if depart}<p class="aide">{t('compte.retour.departAide')}</p>{/if}
    <div class="card connus">
      {#each connus as c}
        <button><Portrait /><span class="grow"><b>{c.prenom}</b><span>{c.email}</span></span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
      {/each}
      <a href="#/profil/compte/entree"><span class="plus" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg></span><span class="grow"><b>{t('compte.retour.autre')}</b></span></a>
    </div>
    <a class="btn secondary block" href="#/accueil">{t('compte.retour.sans')}</a>
  </div>
  <a class="lien discret" href="#/profil/compte/gerer">{t('compte.retour.gerer')}</a>
</div>

<style>
  .connus { padding: 4px 0; }
  .connus > * { width: 100%; display: flex; align-items: center; gap: 14px; min-height: 76px; padding: 10px 16px; background: none; border: 0; color: var(--text); text-align: left; text-decoration: none; cursor: pointer; }
  .connus > * + * { box-shadow: inset 0 1px 0 var(--line); }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .grow > span { font-size: 14px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; }
  .plus { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; border: 1.5px solid var(--line); color: var(--text-2); }
</style>
