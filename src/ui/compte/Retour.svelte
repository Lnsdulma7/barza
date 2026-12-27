<script lang="ts">
  // Des comptes sont déjà connus de ce téléphone : en reprendre un, en ajouter un, ou continuer sans.
  // `depart` : on vient de se déconnecter (pas de fête, et on rappelle que rien n'est effacé).
  import { t } from '../../i18n'
  import type { Compte } from '../../engine/compte'
  import Cigogne from '../Cigogne.svelte'
  import Apercu from './Apercu.svelte'
  import { compte } from './etat.svelte'
  import Ligne from './Ligne.svelte'
  import { lireNav } from './nav'
  import { reprendre } from './service'

  let { depart = false }: { depart?: boolean } = $props()
  const nav = lireNav()
  async function choisir(c: Compte) {
    await reprendre(c)
    nav.fini()
  }
</script>

<div class="cpt">
  <div class="centre">
    <div class="barza"><Cigogne humeur={depart ? 'contente' : 'hourra'} taille={168} accessoire={null} /></div>
    <h2>{t(depart ? 'compte.retour.depart' : 'compte.retour.titre')}</h2>
    {#if depart}<p class="aide">{t('compte.retour.departAide')}</p>{/if}
    <div class="card connus">
      {#each compte.connus as c (c.email)}
        <button onclick={() => choisir(c)}><Ligne compte={c} />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
      {/each}
      <button onclick={() => nav.aller('entree')}><span class="plus" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg></span><b>{t('compte.retour.autre')}</b></button>
    </div>
    <button class="btn secondary block" onclick={nav.fini}>{t('compte.retour.sans')}</button>
    <Apercu />
  </div>
  <button class="lien discret" onclick={() => nav.aller('gerer')}>{t('compte.retour.gerer')}</button>
</div>

<style>
  .connus { padding: 4px 0; }
  .connus > * { width: 100%; display: flex; align-items: center; gap: 14px; min-height: 76px; padding: 10px 16px; background: none; border: 0; color: var(--text); text-align: left; cursor: pointer; }
  .connus > * + * { box-shadow: inset 0 1px 0 var(--line); }
  .plus { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; border: 1.5px solid var(--line); color: var(--text-2); }
</style>
