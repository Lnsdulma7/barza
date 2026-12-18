<script lang="ts">
  // Coșurile Tanei : un mot arrive, on le range dans le panier de son pluriel (-e ou -uri). 10 mots, pas de chrono.
  import { buildCosuri, cosuriWon } from '../../engine/bonus'
  import { seededRng } from '../../engine/quiz'
  import { speakRo } from '../speech'
  import { feedback } from '../sfx'
  import { verdictTitle, type Title } from '../../engine/praise'
  import type { Retenir } from '../minijeu/assets'
  import type { Palier } from '../../engine/palier'

  let { palier = 2, onend, onquit }: { palier?: Palier; onend: (r: { won: boolean; parfait?: boolean; sub: string; retenir: Retenir[] }) => void; onquit: () => void } = $props()
  const words = buildCosuri(seededRng(Date.now()), palier)
  const TOTAL = words.length
  let i = $state(0)
  let right = $state(0)
  let streak = $state(0)
  let said = $state<'e' | 'uri' | undefined>(undefined)
  let w = $derived(words[i])
  let title = $state<Title | undefined>(undefined)
  const missed: Retenir[] = []

  function pick(end: 'e' | 'uri') {
    if (said) return
    said = end
    const good = end === w.end
    feedback(good ? 'juste' : 'faux')
    streak = good ? streak + 1 : 0
    title = verdictTitle(good ? 'juste' : 'faux', streak)
    if (good) right++
    else if (missed.length < 3) missed.push({ ro: `${w.sg} → ${w.pl}`, note: `pluriel en -${w.end}` })
    speakRo(w.pl)
  }
  function next() {
    if (i + 1 >= TOTAL) onend({ won: cosuriWon(right, TOTAL), parfait: right === TOTAL, sub: `${right} bien rangés sur ${TOTAL}`, retenir: missed.length ? missed : [{ ro: 'scaune · trenuri', note: 'pluriels en -e et en -uri' }] })
    else { said = undefined; i++ }
  }
</script>

<section class="g">
  <div class="top"><span class="n">{i + 1}/{TOTAL}</span><span class="n">✓ {right}{streak >= 3 ? ` · série ×${streak}` : ''}</span><button class="x" aria-label="Quitter" onclick={onquit}>✕</button></div>
  <span class="label">Range le mot dans le bon panier : quel pluriel ?</span>
  <div class="word" class:ok={said && said === w.end} class:ko={said && said !== w.end}>
    <span class="muted">un…</span>
    <span lang="ro" class="big">{w.sg}</span>
    <span class="muted">{w.fr}</span>
    {#if said}<span lang="ro" class="pl">{w.pl}</span>{/if}
  </div>
  <div class="baskets">
    <button class="bk" disabled={!!said} onclick={() => pick('e')}><span lang="ro" class="end">-e</span><span lang="ro" class="ex">scaune, orașe</span></button>
    <button class="bk" disabled={!!said} onclick={() => pick('uri')}><span lang="ro" class="end">-uri</span><span lang="ro" class="ex">trenuri, drumuri</span></button>
  </div>
  <div class="grow"></div>
  {#if said}
    <div class="feedback" class:faux={said !== w.end} class:excellent={said === w.end && title?.tone === 'excellent'} role="status">
      <span class="v-title" lang={title?.lang}>{title?.text}</span>
      <span><span lang="ro">{w.sg} → {w.pl}</span> <span class="muted">— pluriel en -{w.end}</span></span>
      <button class="btn block" onclick={next}>{i + 1 >= TOTAL ? 'Terminer' : 'Continuer'}</button>
    </div>
  {/if}
</section>

<style>
  .g { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px); }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .n { font-size: 13px; color: var(--text-2); font-weight: 600; }
  .x { width: 44px; height: 44px; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .word { margin-top: 6px; background: var(--surface); border: 0; box-shadow: 0 14px 28px -12px rgba(0,0,0,.7); border-radius: 18px; padding: 28px 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; transform: rotate(-3deg); }
  .big { font-family: var(--font-title); font-size: 42px; font-weight: 700; }
  .pl { font-size: 18px; font-weight: 700; color: var(--ocre); }
  .baskets { display: flex; gap: 12px; margin-top: 8px; }
  .bk { flex: 1; min-height: 110px; border-radius: 0 0 44px 44px; background: #3A2A1E; border: 0; color: var(--text); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; cursor: pointer; font: inherit; }
  .bk:active:not(:disabled) { transform: scale(.97); }
  .end { font-size: 28px; font-weight: 800; color: var(--ocre); } .ex { font-size: 12px; color: var(--text-2); }
  .grow { flex: 1; }
  .muted { color: var(--text-2); }
</style>
