<script lang="ts">
  // Suppression du compte, exigée dans l'app par Apple et Google. La progression du téléphone reste.
  import { t } from '../../i18n'
  import { replace } from '../router.svelte'
  import Apercu from './Apercu.svelte'
  import { compte } from './etat.svelte'
  import Haut from './Haut.svelte'
  import { lireNav } from './nav'
  import { supprimerCompte } from './service'
  const nav = lireNav()
  let compris = $state(false)
  async function supprimer() {
    if (!compte.actif) return
    await supprimerCompte(compte.actif.email)
    replace('profil')
  }
</script>

<div class="cpt">
  <Haut titre={t('compte.supprimer.titre')} onretour={() => nav.aller('compte')} />
  <Apercu />
  <div class="card"><h3>{t('compte.supprimer.efface')}</h3><ul><li>{t('compte.supprimer.efface1')}</li><li>{t('compte.supprimer.efface2')}</li></ul></div>
  <div class="card"><h3>{t('compte.supprimer.garde')}</h3><ul><li>{t('compte.supprimer.garde1')}</li></ul></div>
  <p class="note">{t('compte.supprimer.plus')}</p>
  <div class="bas">
    <label class="card sq-row ok"><input type="checkbox" class="sq" bind:checked={compris} /><span>{t('compte.supprimer.compris')}</span></label>
    <button class="btn block" disabled={!compris} onclick={supprimer}>{t('compte.supprimer.oui')}</button>
    <button class="btn secondary block" onclick={() => nav.aller('compte')}>{t('compte.supprimer.non')}</button>
  </div>
</div>

<style>
  h3 { margin: 0 0 8px; font-size: 17px; font-weight: 700; } ul { margin: 0; padding-left: 20px; display: grid; gap: 6px; font-size: 16px; }
  .note { margin: 0; font-size: 15px; color: var(--text-2); line-height: 1.45; }
  .ok { display: flex; align-items: center; gap: 14px; font-weight: 600; cursor: pointer; }
</style>
