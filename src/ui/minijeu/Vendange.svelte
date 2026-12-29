<script lang="ts">
  // J2 · Vendange (lot 14) : des grappes tombent ; toucher celles dont le mot suit la règle du jour.
  // 60 s, 12 grappes pour gagner, 3 erreurs au plus (une bonne grappe laissée tomber ne compte pas).
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { onDestroy, onMount, untrack } from 'svelte'
  import type { CardItem } from '../../engine/packs'
  import type { VocabItem } from '../../engine/content-types'
  import { seededRng } from '../../engine/quiz'
  import {
    buildVendange, genderNote, VENDANGE_GOAL, VENDANGE_MAX_ERRORS, VENDANGE_MS, vendangeEnd, vendangeWon,
    type Grape, type VendangeRule,
  } from '../../engine/minijeu'
  import { answerFeedback } from '../sfx'
  import { jeuIcon, vulpita } from './assets'
  import type { Retenir } from './assets'
  import type { Palier } from '../../engine/palier'

  let { rule, items, palier = 2, onend, onquit }: {
    rule: VendangeRule
    palier?: Palier
    items: Map<string, CardItem>
    onend: (r: { won: boolean; parfait?: boolean; sub: string; retenir: Retenir[] }) => void
    onquit: () => void
  } = $props()

  // Partie figée à l'ouverture (le composant est recréé à chaque partie).
  const grapes: Grape[] = untrack(() => buildVendange(items.values(), rule, seededRng(Date.now()), palier))
  /** Grappes touchées : état et position figée, montrées encore 450 ms. */
  let hit = $state<Record<number, { ok: boolean; y: number; t: number }>>({})
  let caught = $state(0)
  let errors = $state(0)
  let elapsed = $state(0)
  let fieldH = $state(400)
  let fieldW = $state(320)
  let surprise = $state(0)
  const wrong: Grape[] = []
  const missed = new Set<number>()
  let raf = 0
  let last = 0
  let done = false

  function frame(ts: number) {
    // Temps de jeu accumulé par image (plafonné) : l'app en arrière-plan met le jeu en pause.
    if (last) elapsed += Math.min(100, ts - last)
    last = ts
    for (const g of grapes) if (g.ok && !hit[g.id] && elapsed > g.at + g.fall) missed.add(g.id)
    const end = vendangeEnd({ caught, errors }, elapsed)
    if (end) return finish()
    raf = requestAnimationFrame(frame)
  }

  onMount(() => { raf = requestAnimationFrame(frame) })
  onDestroy(() => cancelAnimationFrame(raf))

  let visible = $derived(grapes.filter((g) => {
    const h = hit[g.id]
    if (h) return elapsed - h.t < 450
    return elapsed >= g.at && elapsed < g.at + g.fall
  }))

  // Hauteur d'une grappe et de son mot : elle entre par le haut, entièrement cachée.
  const GRAPE_H = 136
  function yOf(g: Grape): number {
    const h = hit[g.id]
    if (h) return h.y
    return ((elapsed - g.at) / g.fall) * (fieldH + GRAPE_H) - GRAPE_H
  }

  function tap(g: Grape) {
    if (hit[g.id] || done) return
    hit[g.id] = { ok: g.ok, y: yOf(g), t: elapsed }
    if (g.ok) {
      caught += 1
      answerFeedback('juste')
    } else {
      errors += 1
      wrong.push(g)
      surprise = elapsed
      answerFeedback('faux')
    }
  }

  function note(g: Grape): Retenir {
    const it = items.get(g.itemId) as VocabItem | undefined
    return { ro: g.word, note: genderNote(g.word, g.gender, it?.forms?.pl) }
  }

  function finish() {
    if (done) return
    done = true
    cancelAnimationFrame(raf)
    const won = vendangeWon({ caught, errors })
    const seen = new Set<string>()
    const pick = [...wrong, ...grapes.filter((g) => missed.has(g.id))].filter((g) => !seen.has(g.word) && seen.add(g.word))
    const retenir = pick.slice(0, 3).map(note)
    if (retenir.length === 0) {
      const ex = grapes.find((g) => g.ok && hit[g.id])
      if (ex) retenir.push(note(ex))
    }
    const secs = Math.round(Math.min(elapsed, VENDANGE_MS) / 1000)
    const sub = `${t('vendangeJeu.grappes', { n: caught })} · ${t('vendangeJeu.erreurs', { n: errors })} · ${t('vendangeJeu.secondes', { n: secs })}`
    onend({ won, parfait: won && errors === 0, sub: won ? sub : `${sub} · ${t('vendangeJeu.ilEnFallait', { n: VENDANGE_GOAL })}${errors > VENDANGE_MAX_ERRORS ? `, ${t('vendangeJeu.troisErreurs')}` : ''}`, retenir })
  }

  let left = $derived(Math.max(0, Math.ceil((VENDANGE_MS - elapsed) / 1000)))
  let mood = $derived(elapsed - surprise < 900 && surprise > 0 ? 'surprise' as const : 'contente' as const)
</script>

<section class="vend gf">
  <div class="bar">
    <div class="track" role="timer" aria-label={t('vendangeJeu.timerAria', { n: left })}><div class="fill" style:width="{(left / 60) * 100}%"></div></div>
    <span class="time">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
    <button class="close" aria-label={t('vendangeJeu.quitter')} onclick={onquit}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="score">
    <span class="n"><img class="px" src={jeuIcon('grappe')} alt="" width="22" height="22" />{caught} / {VENDANGE_GOAL}</span>
    <span class="muted s13">{t('vendangeJeu.erreursLabel')} <b class="ko">{errors}</b> / {VENDANGE_MAX_ERRORS}</span>
  </div>
  <div class="rule">{t('vendangeJeu.regleA')} <b>{rule.short}</b> {t('vendangeJeu.regleB')}</div>

  <div class="field" bind:clientHeight={fieldH} bind:clientWidth={fieldW}>
    {#each visible as g (g.id)}
      {@const h = hit[g.id]}
      <button
        class="grape"
        class:ok={h?.ok === true}
        class:ko={h?.ok === false}
        style:transform="translate({g.x * Math.max(0, fieldW - 170) / 0.8}px, {yOf(g)}px)"
        onpointerdown={() => tap(g)}
        aria-label={g.word}
      >
        {#if h}<span class="tag">{h.ok ? '+1' : '✕'}</span>{/if}
        <img class="px" src={jeuIcon('grappe')} alt="" width="40" height="40" />
        <span class="word" lang={getTargetLang()}>{g.word}</span>
      </button>
    {/each}
  </div>

  <div class="foot">
    <img src={vulpita(mood)} alt={t('vendangeJeu.vulpita')} width="64" height="70" />
    <img class="px" src={jeuIcon('panier')} alt={t('vendangeJeu.panier')} width="72" height="72" />
    <span style="width: 64px"></span>
  </div>
</section>

<style>
  .vend { display: flex; flex-direction: column; gap: 6px; height: calc(100dvh - 32px - env(safe-area-inset-top)); user-select: none; -webkit-user-select: none; touch-action: manipulation; }
  .bar { display: flex; align-items: center; gap: 12px; }
  .track { flex: 1; height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .fill { height: 100%; background: var(--ocre); }
  .time { font-weight: 700; font-size: 14px; color: var(--ocre); font-variant-numeric: tabular-nums; }
  .close { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .score { display: flex; justify-content: space-between; align-items: center; }
  .n { display: flex; align-items: center; gap: 6px; font-weight: 700; }
  .ko { color: var(--accent); }
  .rule { background: var(--surface-2); border-radius: 999px; padding: 6px 12px; text-align: center; font-size: 13px; font-weight: 600; }
  .rule b { color: var(--ocre); }
  .field { position: relative; flex: 1; overflow: hidden; }
  .grape {
    position: absolute; left: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: 2px;
    background: none; border: 0; padding: 4px; color: var(--text); cursor: pointer; will-change: transform;
  }
  .word { background: var(--surface); border: 0; border-radius: 999px; padding: 3px 10px; font-size: 15px; font-weight: 700; white-space: nowrap; }
  .grape.ok .word { border-color: var(--ocre); }
  .grape.ko .word { border-color: var(--accent); }
  .tag { position: absolute; top: -14px; left: 50%; transform: translateX(-50%); font-weight: 700; font-size: 13px; color: var(--ocre); }
  .grape.ko .tag { color: var(--accent); }
  .foot { display: flex; align-items: flex-end; justify-content: space-between; padding-bottom: 6px; }
  .px { image-rendering: pixelated; }
  .muted { color: var(--text-2); } .s13 { font-size: 13px; }
</style>
