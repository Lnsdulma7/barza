<script lang="ts">
  // Combo fêté (v0.16.3, Léo : « Barza trop discret ») : Barza surgit au centre en rebondissant, rayons qui
  // tournent, étincelles et petite salve de confettis, plus la vibration du combo. 1,8 s, ne bloque rien.
  import Cigogne from '../Cigogne.svelte'
  import { comboRo } from '../../engine/praise'
  import { confetti } from '../fx/confetti'

  let { fire }: { fire: { n: number; id: number } | null } = $props()
  let show = $state<{ n: number; id: number } | null>(null)
  let t: ReturnType<typeof setTimeout> | undefined
  let last = -1
  $effect(() => {
    if (!fire || fire.id === last) return
    last = fire.id
    show = fire
    confetti({ x: innerWidth / 2, y: innerHeight * 0.42 }, 46)
    clearTimeout(t)
    t = setTimeout(() => (show = null), 1800)
  })
</script>

{#if show}
  {#key show.id}
    <div class="fete" role="status" aria-label="{show.n} bonnes réponses d’affilée">
      <div class="rays" aria-hidden="true"></div>
      <div class="bird"><Cigogne humeur="fiere" taille={128} /></div>
      <span class="spark s1" aria-hidden="true">✦</span><span class="spark s2" aria-hidden="true">✦</span><span class="spark s3" aria-hidden="true">✦</span>
      <div class="banner"><span lang="ro" class="ro">{comboRo(show.n)}</span><span class="fr">{show.n} d’affilée</span></div>
    </div>
  {/key}
{/if}

<style>
  .fete { position: fixed; left: 50%; top: 38%; z-index: 40; width: 260px; height: 260px; margin: -130px 0 0 -130px; display: grid; place-items: center; pointer-events: none; animation: out 1.8s ease-in forwards; }
  .rays { position: absolute; inset: 0; border-radius: 50%; background: repeating-conic-gradient(from 0deg, color-mix(in srgb, var(--ocre) 38%, transparent) 0 12deg, transparent 12deg 30deg); mask: radial-gradient(circle, #000 30%, transparent 70%); -webkit-mask: radial-gradient(circle, #000 30%, transparent 70%); animation: spin 1.8s linear, grow .35s ease-out; }
  .bird { position: relative; animation: pop .55s cubic-bezier(.2, 1.6, .4, 1) both, wiggle .5s .55s ease-in-out 2; }
  .banner { position: absolute; bottom: 6px; display: flex; flex-direction: column; align-items: center; background: var(--ocre); color: #1c140c; border-radius: 12px; padding: 6px 16px; box-shadow: 0 4px 0 rgba(0,0,0,.35); animation: pop .45s .18s cubic-bezier(.2, 1.6, .4, 1) both; }
  .ro { font-family: var(--font-title); font-size: 20px; font-weight: 700; line-height: 1.1; }
  .fr { font-size: 12px; font-weight: 700; }
  .spark { position: absolute; color: var(--flamme-coeur); font-size: 22px; animation: twinkle .9s ease-in-out infinite; }
  .s1 { top: 22px; left: 40px; } .s2 { top: 60px; right: 26px; animation-delay: .25s; font-size: 16px; } .s3 { bottom: 70px; left: 22px; animation-delay: .5s; font-size: 14px; }
  @keyframes pop { 0% { transform: scale(0) rotate(-12deg); opacity: 0; } 70% { transform: scale(1.18) rotate(4deg); opacity: 1; } 100% { transform: scale(1) rotate(0); } }
  @keyframes wiggle { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-7deg) translateY(-6px); } 75% { transform: rotate(7deg) translateY(-6px); } }
  @keyframes spin { to { transform: rotate(140deg); } }
  @keyframes grow { from { transform: scale(.2); opacity: 0; } }
  @keyframes twinkle { 0%, 100% { transform: scale(.6); opacity: .4; } 50% { transform: scale(1.2); opacity: 1; } }
  @keyframes out { 0%, 82% { opacity: 1; } 100% { opacity: 0; transform: translateY(-16px); } }
  :global(.reduce-motion) .fete *, :global(.reduce-motion) .fete { animation-duration: .01s !important; animation-iteration-count: 1 !important; }
  @media (prefers-reduced-motion: reduce) { .fete *, .fete { animation-duration: .01s !important; animation-iteration-count: 1 !important; } }
</style>
