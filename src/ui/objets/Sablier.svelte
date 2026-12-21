<script lang="ts">
  // N3 / N4 · Sablier (v0.16.3) : barre de temps de la question affichée. Lit le chrono de la note (voix exclue) ;
  // à zéro, appelle `onexpire` une seule fois par question.
  import { t } from '../../i18n'
  import { onDestroy } from 'svelte'
  import { chrono } from '../../engine/chrono'
  import { look } from '../skins/store'

  let { limitMs, qKey, running, onexpire }: {
    limitMs: number
    /** Question affichée : le sablier repart à chaque nouvelle clé. */
    qKey: string
    /** Faux pendant la correction : la barre se fige. */
    running: boolean
    onexpire: () => void
  } = $props()

  let left = $state(0)
  let fired = ''
  const tick = setInterval(() => {
    if (!running) return
    const ms = chrono.peek()
    if (ms === undefined) return
    left = Math.max(0, limitMs - ms)
    if (left <= 0 && fired !== qKey) {
      fired = qKey
      onexpire()
    }
  }, 100)
  onDestroy(() => clearInterval(tick))
  $effect(() => { void qKey; left = limitMs })

  let pct = $derived(Math.round((100 * left) / limitMs))
  let low = $derived(left <= limitMs / 3)
  let secs = $derived(Math.ceil(left / 1000))
</script>

<div class="sab" class:low>
  <img src={$look('sablier')} alt="" width="22" height="22" />
  <div class="track" role="timer" aria-label={t('sablier.aria', { n: secs })}><div class="fill" style:width="{pct}%"></div></div>
  <b>{t('sablier.secs', { n: secs })}</b>
</div>

<style>
  .sab { display: flex; align-items: center; gap: 10px; --c: var(--ocre); }
  .sab.low { --c: #ef6a5c; }
  img { image-rendering: pixelated; flex: none; }
  .track { flex: 1; height: 12px; background: var(--surface-2); border: 1px solid var(--line); border-radius: 3px; overflow: hidden; }
  .fill { height: 100%; background: repeating-linear-gradient(90deg, var(--c) 0 8px, color-mix(in srgb, var(--c) 80%, transparent) 8px 10px); transition: width .1s linear; }
  b { min-width: 34px; text-align: right; font-size: 15px; color: var(--c); }
  @media (prefers-reduced-motion: reduce) { .fill { transition: none; } }
</style>
