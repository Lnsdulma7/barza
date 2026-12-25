<script lang="ts">
  import { t } from '../../i18n'
  import { go } from '../router.svelte'
  import CapIcon from './CapIcon.svelte'

  let { el = $bindable() }: { el?: HTMLElement } = $props()
</script>

<div class="tuile" bind:this={el}>
  <div class="hd"><CapIcon size={34} /><h2>{t('examen.titre')}</h2></div>
  <p>{t('examen.accroche')}</p>
  <button onclick={() => go('accueil', 'examen')}>{t('examen.commencer')}</button>
</div>

<style>
  .tuile { margin-top: 18px; padding: 18px; border-radius: 22px; background: var(--exam); color: var(--exam-on); display: flex; flex-direction: column; gap: 10px; }
  .hd { display: flex; align-items: center; gap: 12px; }
  h2 { margin: 0; font-size: 21px; font-weight: 700; }
  p { margin: 0; font-size: 14px; line-height: 1.45; opacity: .9; }
  button { min-height: 52px; border: 0; border-radius: 999px; background: #fff; color: #4a2a86; font: inherit; font-weight: 800; cursor: pointer; }
</style>
