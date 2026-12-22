<script lang="ts">
  // Carte du boss en combat : portrait, nom, barre de vie, et trois écus d'acier au bout de la barre (choix de Léo,
  // 2026-12-22, « La barre blindée »). L'écu du bout se brise en premier (réponse juste) ; « presque juste » le fait
  // vibrer sans le briser ; écus tombés, le boss est vulnérable et la barre s'éclaire. Règle : engine/boss-fight.ts.
  import { onDestroy, untrack } from 'svelte'
  import { t } from '../../i18n'
  import { BOSS_LIFE, BOSS_SHIELDS, BOSS_TOTAL, bossRemaining, isVulnerable, type BossFight, type BossHit } from '../../engine/boss-fight'
  import { reducedMotion } from '../fx/confetti'
  import { ecuSvg } from './ecu'

  /** `n` change à chaque coup, pour rejouer l'animation même si le résultat est le même. */
  export interface HitEvent { kind: BossHit; n: number }
  let { name, sprite, alt = '', fight, hit }: { name: string; sprite?: string; alt?: string; fight: BossFight; hit?: HitEvent } = $props()

  const FULL = ecuSvg()
  const LEFT = ecuSvg('g')
  const RIGHT = ecuSvg('d')
  const SLOTS = Array.from({ length: BOSS_SHIELDS }, (_, k) => k)
  const BREAK_MS = 800

  let remaining = $derived(bossRemaining(fight))
  let vulnerable = $derived(isVulnerable(fight))
  /** Écus en train de se briser (leur place reste occupée le temps de l'animation). */
  let breaking = $state<boolean[]>(SLOTS.map(() => false))
  let buzzing = $state(-1)
  let prevShields = untrack(() => fight.shields)

  $effect(() => {
    const now = fight.shields
    const before = prevShields
    prevShields = now
    if (now < before) {
      if (reducedMotion()) return
      for (let k = now; k < before; k++) {
        breaking[k] = true
        timers.add(setTimeout(() => (breaking[k] = false), BREAK_MS))
      }
    } else if (now > before) breaking = SLOTS.map(() => false)
  })
  const timers = new Set<ReturnType<typeof setTimeout>>()
  onDestroy(() => timers.forEach(clearTimeout))

  $effect(() => {
    if (hit?.kind !== 'ecu-vibre' || reducedMotion()) return
    const k = untrack(() => fight.shields) - 1
    buzzing = k
    const id = setTimeout(() => (buzzing = -1), 600)
    return () => {
      clearTimeout(id)
      buzzing = -1
    }
  })

  let message = $derived.by(() => {
    if (!hit) return ''
    if (hit.kind === 'ecu-vibre') return t('bossVie.vibre')
    if (hit.kind === 'ecu-brise') return fight.shields > 0 ? t('bossVie.brise', { n: fight.shields }) : t('bossVie.tombes')
    return ''
  })
</script>

<div class="card bosscard" class:nu={vulnerable}>
  {#if sprite}<img class="px" src={sprite} {alt} width="60" height="64" />{/if}
  <div class="life">
    <span class="life-t">
      <b>{name}</b>
      {#if vulnerable}<span class="vuln">{t('bossVie.vulnerable', { n: remaining })}</span>
      {:else}<span class="muted">{remaining} / {BOSS_TOTAL}</span>{/if}
    </span>
    <div class="track" role="meter" aria-label={vulnerable ? t('bossVie.ariaVulnerable', { nom: name, n: remaining, total: BOSS_TOTAL }) : t('bossVie.aria', { nom: name, n: remaining, total: BOSS_TOTAL })}
      aria-valuemin="0" aria-valuemax={BOSS_TOTAL} aria-valuenow={remaining}>
      <div class="lifebar"><div style:width="{(fight.life / BOSS_TOTAL) * 100}%"></div></div>
      {#each SLOTS as k (k)}
        <span class="slot" style:left="{((BOSS_TOTAL - BOSS_SHIELDS + k) / BOSS_TOTAL) * 100}%" style:width="{100 / BOSS_TOTAL}%" aria-hidden="true">
          {#if k < fight.shields}
            <span class="ecu" class:buzz={buzzing === k}>{@html FULL}</span>
          {:else if breaking[k]}
            <span class="half g">{@html LEFT}</span><span class="half d">{@html RIGHT}</span>
            <span class="ring"></span>
            {#each [0, 1, 2, 3, 4, 5] as s (s)}<span class="spark" style:--a="{s * 60 + 20}deg"></span>{/each}
          {/if}
        </span>
      {/each}
    </div>
  </div>
</div>
<p class="msg" role="status" aria-live="polite">{message}</p>

<style>
  .bosscard { display: flex; gap: 12px; align-items: center; padding: 10px 12px; position: relative; overflow: visible; }
  .bosscard .px { image-rendering: pixelated; }
  .life { flex: 1; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .life-t { display: flex; justify-content: space-between; align-items: baseline; font-size: 13px; }
  .vuln { color: var(--faux); font-weight: 800; font-size: 12.5px; }
  /* Piste : la barre de vie de l'app (inchangée) + trois emplacements d'écus à son extrémité. */
  .track { position: relative; height: 34px; }
  .lifebar { position: absolute; left: 0; right: 0; top: 11px; height: 12px; background: var(--surface-2); border-radius: 3px; overflow: hidden; }
  .lifebar div { height: 100%; background: repeating-linear-gradient(90deg, #8fc489 0 8px, #7ab074 8px 10px); transition: width .35s; }
  .nu .lifebar { box-shadow: 0 0 0 1.5px rgba(255, 214, 150, .9), 0 0 10px rgba(255, 200, 120, .45); overflow: visible; }
  .slot { position: absolute; top: 0; height: 34px; display: flex; align-items: center; justify-content: center; }
  .ecu, .half { position: absolute; inset: 0; display: block; filter: drop-shadow(0 2px 2px rgba(0, 0, 0, .5)); }
  .ecu :global(svg), .half :global(svg) { width: 100%; height: 100%; display: block; }
  .ecu.buzz { animation: buzz .55s; filter: drop-shadow(0 0 5px #ffd488) brightness(1.08); }
  .half.g { animation: fly-g .8s cubic-bezier(.3, .6, .5, 1) forwards; }
  .half.d { animation: fly-d .8s cubic-bezier(.3, .6, .5, 1) forwards; }
  .ring { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border: 2px solid #f4f9ff; border-radius: 50%; animation: ring .45s ease-out forwards; }
  .spark { position: absolute; left: 50%; top: 50%; width: 3px; height: 9px; margin: -4px 0 0 -1px; border-radius: 2px; background: #fff; box-shadow: 0 0 5px #cfe6ff; transform: rotate(var(--a)) translateY(0); animation: spark .55s ease-out forwards; }
  /* Deux lignes réservées : le message apparaît sans faire sauter la question. */
  .msg { min-height: 2.7em; margin: 4px 0 0; font-size: 13px; text-align: center; color: var(--text-2); line-height: 1.35; }
  @keyframes buzz {
    0%, 100% { transform: translate(0, 0); }
    10% { transform: translate(-3px, 1px) rotate(-3deg); }
    20% { transform: translate(3px, -1px) rotate(3deg); }
    30% { transform: translate(-3px, 0) rotate(-2deg); }
    40% { transform: translate(3px, 1px) rotate(2deg); }
    55% { transform: translate(-2px, 0); }
    70% { transform: translate(2px, 0); }
    85% { transform: translate(-1px, 0); }
  }
  @keyframes fly-g { to { transform: translate(-12px, 14px) rotate(-30deg); opacity: 0; } }
  @keyframes fly-d { to { transform: translate(12px, 14px) rotate(30deg); opacity: 0; } }
  @keyframes ring { to { transform: scale(2.2); opacity: 0; } }
  @keyframes spark { to { transform: rotate(var(--a)) translateY(-26px); opacity: 0; } }
</style>
