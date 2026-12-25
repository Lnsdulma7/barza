<script lang="ts">
  // Pastille violette flottante de l'accueil. Elle disparaît dès que la tuile du bas arrive à l'écran : jamais de superposition.
  import { t } from '../../i18n'
  import { go } from '../router.svelte'
  import CapIcon from './CapIcon.svelte'

  let { tile }: { tile?: HTMLElement } = $props()
  let hidden = $state(true)
  $effect(() => {
    if (!tile) return
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabbar-h')) || 64
    const obs = new IntersectionObserver(([e]) => (hidden = e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: `0px 0px -${bar}px 0px` })
    obs.observe(tile)
    return () => obs.disconnect()
  })
</script>

<button class="badge" class:hidden aria-label={t('examen.titre')} onclick={() => go('accueil', 'examen')}><CapIcon size={58} bolt /></button>

<style>
  .badge {
    position: fixed; z-index: 4; right: max(16px, calc(50% - 264px)); bottom: calc(var(--tabbar-h) + 14px + env(safe-area-inset-bottom));
    width: 58px; height: 58px; padding: 0; border: 0; border-radius: 999px; background: var(--exam); display: grid; place-items: center; cursor: pointer;
    box-shadow: 0 4px 0 var(--exam-ombre), 0 8px 18px rgba(20, 10, 40, .25); -webkit-tap-highlight-color: transparent; transition: opacity .15s, visibility .15s;
  }
  .badge:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--exam-ombre); }
  .badge.hidden { opacity: 0; visibility: hidden; }
</style>
