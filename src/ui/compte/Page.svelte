<script lang="ts">
  import { t } from '../../i18n'
  import SubHead from '../progress/SubHead.svelte'
  import Portrait from './Portrait.svelte'
  import Deconnexion from './Deconnexion.svelte'
  let { feuille = false }: { feuille?: boolean } = $props()
  let ouverte = $state(false)
  $effect.pre(() => { ouverte = feuille })
</script>

<div class="page">
  <SubHead title={t('compte.page.titre')} />
  <div class="card qui"><Portrait taille={64} /><span class="grow"><b>Léo</b><span>leo@exemple.fr</span></span></div>
  <div class="card group">
    <p><span>{t('compte.page.connexion')}</span><span class="val">Google</span></p>
    <p><span>{t('compte.page.sauvegarde')}</span><span class="val">Aujourd’hui, 20:14</span></p>
    <button class="maj">{t('compte.page.maintenant')}</button>
  </div>
  <button class="btn secondary block" onclick={() => (ouverte = true)}>{t('compte.profil.deconnecter')}</button>
  <a class="suppr" href="#/profil/compte/supprimer">{t('compte.page.supprimer')}</a>
</div>
{#if ouverte}<Deconnexion onclose={() => (ouverte = false)} />{/if}

<style>
  .page { display: grid; gap: 12px; }
  .qui { display: flex; align-items: center; gap: 14px; }
  .grow { display: flex; flex-direction: column; } .grow b { font-size: 20px; } .grow span { color: var(--text-2); font-size: 15px; }
  .group { padding: 0 16px; } .group p { margin: 0; min-height: 56px; display: flex; align-items: center; justify-content: space-between; }
  .group p + p { box-shadow: 0 -1px 0 var(--line); } .val { color: var(--text-2); font-weight: 600; }
  .maj { min-height: 52px; padding: 0; border: 0; background: none; color: var(--text); font: inherit; font-weight: 700; text-align: left; text-decoration: underline; text-underline-offset: 3px; box-shadow: 0 -1px 0 var(--line); }
  .suppr { justify-self: center; min-height: 44px; display: grid; place-items: center; margin-top: 12px; color: var(--text-2); font-size: 15px; font-weight: 600; }
</style>
