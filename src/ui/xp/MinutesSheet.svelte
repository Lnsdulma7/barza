<script lang="ts">
  // Minutes par jour (planche parcours4, écran 17). Feuille ouverte depuis Profil > Réglages ;
  // le nouveau rythme s'applique dès demain : la session et le seuil de série du jour en cours ne bougent pas.
  import { t } from '../../i18n'
  import { saveDailyMinutes } from '../../db/onboarding'
  import MinutesChoices from '../kit/MinutesChoices.svelte'
  import type { Minutes } from '../../engine/minutes'

  let { current, onclose }: { current: Minutes; onclose: () => void } = $props()
  let value = $state<Minutes>(current)

  async function save() {
    if (value !== current) await saveDailyMinutes(value)
    onclose()
  }
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="min-title">
  <div class="handle" aria-hidden="true"></div>
  <h1 id="min-title">{t('minutes.titre')}</h1>
  <p class="muted">{t('minutes.demain')}</p>
  <MinutesChoices bind:value name="reglages-minutes" legacy={current} />
  <button class="btn block" onclick={save}>{t('minutes.enregistrer')}</button>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  p { margin: 0; font-size: 14px; }
</style>
