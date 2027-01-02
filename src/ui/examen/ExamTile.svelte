<script lang="ts">
  import { t } from '../../i18n'
  import { go } from '../router.svelte'
  import CapIcon from './CapIcon.svelte'

  let { el = $bindable(), bientot = false }: { el?: HTMLElement; /** Aucun sujet dans cette langue : la tuile est là, grisée. */ bientot?: boolean } = $props()
</script>

<div class="tuile" bind:this={el}>
  <div class="hd"><CapIcon size={34} /><h2>{t('examen.titre')}</h2></div>
  <p>{t('examen.accroche')}</p>
  <button class="braise" style="--braise: #8a55d6" disabled={bientot} onclick={() => go('accueil', 'examen')}>
    <span>{bientot ? t('accueil.bientotDisponible') : t('examen.commencer')}</span>
    {#if !bientot}<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>{/if}
  </button>
</div>

<style>
  .tuile { margin-top: 18px; padding: 18px; border-radius: 22px; background: var(--exam); color: var(--exam-on); display: flex; flex-direction: column; gap: 10px; }
  .hd { display: flex; align-items: center; gap: 12px; }
  h2 { margin: 0; font-size: 21px; font-weight: 700; }
  p { margin: 0; font-size: 14px; line-height: 1.45; opacity: .9; }
  button:disabled { opacity: .7; cursor: default; }
  button { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; border: 0; border-radius: 999px; background: #fff; color: #4a2a86; font: inherit; font-weight: 800; cursor: pointer; }
</style>
