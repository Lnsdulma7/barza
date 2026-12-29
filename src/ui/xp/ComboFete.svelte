<script lang="ts">
  // Combo fêté, version « Explosion » (VALIDÉE par Léo le 2026-12-16) : flash doré, rayons géants, Barza
  // 180 px qui rebondit, gros texte qui « claque », léger tremblement et grosse salve de confettis. 2,6 s,
  // ne bloque rien (pointer-events: none). Animations réduites : tout apparaît sans mouvement ni confettis.
  import { t } from '../../i18n'
  import Cigogne from '../Cigogne.svelte'
  import { getTargetLang } from '../../engine/langs'
  import { comboTexte } from '../../engine/praise'
  import { confetti } from '../fx/confetti'

  let { fire }: { fire: { n: number; id: number } | null } = $props()
  let show = $state<{ n: number; id: number } | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined
  let last = -1
  $effect(() => {
    if (!fire || fire.id === last) return
    last = fire.id
    show = fire
    const at = { x: innerWidth / 2, y: innerHeight * 0.42 }
    confetti(at, 170)
    setTimeout(() => confetti(at, 60), 220)
    clearTimeout(timer)
    timer = setTimeout(() => (show = null), 2600)
  })
</script>

{#if show}
  {#key show.id}
    <div class="fete" role="status" aria-label={t('combo.fete', { n: show.n })}>
      <div class="shake">
        <div class="flash" aria-hidden="true"></div>
        <div class="rays" aria-hidden="true"></div>
        <div class="bird"><Cigogne humeur="fiere" taille={180} accessoire={null} /></div>
        <div class="big"><span lang={getTargetLang()}>{comboTexte(show.n).toUpperCase()}</span><small>{t('combo.fete', { n: show.n })}</small></div>
        <div class="n" aria-hidden="true">🔥 {show.n}</div>
      </div>
    </div>
  {/key}
{/if}

<style>
  .fete { position: fixed; inset: 0; z-index: 40; pointer-events: none; overflow: hidden; }
  .shake { position: absolute; inset: 0; animation: shake .5s ease-out; }
  .flash { position: absolute; inset: 0; background: radial-gradient(circle at 50% 42%, rgba(255,210,63,.75), rgba(255,140,26,.35) 40%, transparent 70%); animation: flash .5s ease-out forwards; }
  .rays { position: absolute; left: 50%; top: 42%; width: 130vmax; height: 130vmax; max-width: 900px; max-height: 900px; transform: translate(-50%, -50%); background: repeating-conic-gradient(from 0deg, rgba(255,210,63,.5) 0 8deg, transparent 8deg 20deg); mask: radial-gradient(circle, #000 12%, transparent 60%); -webkit-mask: radial-gradient(circle, #000 12%, transparent 60%); animation: spin 2.6s linear, grow .4s ease-out, fade 2.6s forwards; }
  .bird { position: absolute; left: 50%; top: 42%; margin: -95px 0 0 -90px; animation: pop .6s cubic-bezier(.2, 1.7, .4, 1) both, bob .5s .6s ease-in-out 3, fade 2.6s forwards; }
  .big { position: absolute; left: 0; right: 0; top: calc(42% + 110px); text-align: center; font-weight: 900; font-size: clamp(26px, 8vw, 38px); line-height: 1.05; color: #fff; text-shadow: 0 3px 0 #b3401f, 0 0 22px rgba(255,140,26,.9); animation: slam .5s .15s cubic-bezier(.2, 1.8, .4, 1) both, fade 2.6s forwards; }
  .big small { display: block; margin-top: 8px; font-size: 15px; font-weight: 700; color: var(--flamme-coeur); text-shadow: none; }
  .n { position: absolute; right: 16px; top: 16px; font-weight: 900; font-size: 26px; color: var(--flamme-coeur); animation: thump .45s ease-out 3, fade 2.6s forwards; }
  @keyframes pop { 0% { transform: scale(0) rotate(-12deg); opacity: 0; } 70% { transform: scale(1.18) rotate(4deg); opacity: 1; } 100% { transform: scale(1); } }
  @keyframes slam { 0% { transform: scale(2.6); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
  @keyframes spin { to { transform: translate(-50%, -50%) rotate(160deg); } }
  @keyframes grow { from { opacity: 0; } }
  @keyframes fade { 0%, 78% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes flash { 0% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes shake { 0%, 100% { transform: none; } 15% { transform: translate(-6px, 3px); } 30% { transform: translate(6px, -3px); } 45% { transform: translate(-4px, -2px); } 60% { transform: translate(4px, 2px); } 80% { transform: translate(-2px, 0); } }
  @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px) rotate(3deg); } }
  @keyframes thump { 0% { transform: scale(1.8); } 100% { transform: scale(1); } }
  :global(.reduce-motion) .fete *, :global(.reduce-motion) .fete { animation: none !important; }
  :global(.reduce-motion) .fete .flash, :global(.reduce-motion) .fete .rays { display: none; }
  @media (prefers-reduced-motion: reduce) { .fete *, .fete { animation: none !important; } .flash, .rays { display: none; } }
</style>
