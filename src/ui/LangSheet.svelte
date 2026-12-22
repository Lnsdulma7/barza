<script lang="ts">
  // Feuille « Je veux apprendre » ouverte depuis les Réglages : la grille des langues. Choisir une autre langue recharge l'appli.
  import { t } from '../i18n'
  import { getTargetLang, LEARN_LANGS, type LangCode } from '../engine/langs'
  import LangTiles from './LangTiles.svelte'

  let { onpick, onclose }: { onpick: (lang: LangCode) => void; onclose: () => void } = $props()
  const current = getTargetLang()
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="lang-title">
  <div class="handle" aria-hidden="true"></div>
  <h1 id="lang-title">{t('reglages.langueApprise')}</h1>
  <LangTiles selected={current} available={LEARN_LANGS.map((l) => l.code)} onselect={(c) => (c === current ? onclose() : onpick(c))} />
  <p class="muted note">{t('reglages.langueAppriseRecharge')}</p>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; max-height: 90vh; overflow-y: auto; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .note { font-size: 13px; margin: 0; }
</style>
