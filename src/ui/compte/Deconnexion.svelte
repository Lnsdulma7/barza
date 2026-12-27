<script lang="ts">
  import { t } from '../../i18n'
  let { onclose }: { onclose: () => void } = $props()
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="deco-titre">
  <div class="handle" aria-hidden="true"></div>
  <h1 id="deco-titre">{t('compte.deconnexion.titre')}</h1>
  <p>{t('compte.deconnexion.texte')}</p>
  <p class="muted">{t('compte.deconnexion.suite', { quand: 'aujourd’hui, 20:14' })}</p>
  <a class="btn block" href="#/profil/compte/retour/depart">{t('compte.deconnexion.oui')}</a>
  <button class="btn secondary block" onclick={onclose}>{t('compte.annuler')}</button>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  p { margin: 0; font-size: 16px; }
</style>
