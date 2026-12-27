<script lang="ts">
  // « Mon compte » : qui est connecté, sauvegarde en ligne, déconnexion, suppression.
  import { t } from '../../i18n'
  import { COMPTE_OUVERT } from '../../engine/offre'
  import SubHead from '../progress/SubHead.svelte'
  import Apercu from './Apercu.svelte'
  import Deconnexion from './Deconnexion.svelte'
  import { compte } from './etat.svelte'
  import Ligne from './Ligne.svelte'
  import { lireNav } from './nav'
  const nav = lireNav()
  let ouverte = $state(false)
</script>

<div class="page">
  <SubHead title={t('compte.page.titre')} back="#/profil" />
  {#if compte.actif}
    <Apercu />
    <div class="card qui"><Ligne compte={compte.actif} taille={64} /></div>
    <div class="card group">
      <p><span>{t('compte.page.connexion')}</span><span class="val">{t(`compte.methodes.${compte.actif.methode}`)}</span></p>
      <!-- Date et « Sauvegarder maintenant » : à brancher avec le serveur. -->
      {#if !COMPTE_OUVERT}<p><span>{t('compte.page.sauvegarde')}</span><span class="val">{t('compte.page.bientot')}</span></p>{/if}
    </div>
    <button class="btn secondary block" onclick={() => (ouverte = true)}>{t('compte.deconnecter')}</button>
    <button class="suppr" onclick={() => nav.aller('supprimer')}>{t('compte.page.supprimer')}</button>
    {#if !COMPTE_OUVERT}<button class="suppr voir" onclick={() => nav.aller('choisir')}>{t('compte.page.voirChoix')}</button>{/if}
  {/if}
</div>
{#if ouverte}<Deconnexion onclose={() => (ouverte = false)} />{/if}

<style>
  .page { display: grid; gap: 12px; }
  .qui { display: flex; align-items: center; gap: 14px; }
  .qui :global(b) { font-size: 20px; }
  .group { padding: 0 16px; }
  .group p { margin: 0; min-height: 56px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .group p + p { box-shadow: 0 -1px 0 var(--line); }
  .val { color: var(--text-2); font-weight: 600; text-align: right; }
  .suppr { justify-self: center; min-height: 44px; margin-top: 12px; padding: 0 14px; background: none; border: 0; color: var(--text-2); font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .suppr.voir { margin-top: 0; }
</style>
