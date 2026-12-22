<script lang="ts">
  import { BOOT_TARGET_LANG, gloss } from '../../engine/langs'
  // Pages de suggestion après la session du jour (v0.45, choix de Léo le 2026-12-18 : « Défi d'allié »). Un allié lance un défi sur un point faible
  // des 7 derniers jours (grammaire, conjugaison, quiz ou oral). 3 pages au plus par jour, une par catégorie, enchaînées après chaque exercice
  // proposé ; « Plus tard » arrête les suggestions pour la journée. Elles passent après les pages cœur (voir ui/coeurs/CoeurPages.svelte).
  import { t } from '../../i18n'
  import { untrack } from 'svelte'
  import { route } from '../router.svelte'
  import { onboarding } from '../onboarding/state.svelte'
  import { readHearts } from '../../db/hearts-data'
  import { loadChemin } from '../../db/jour-data'
  import { readDuel } from '../../db/duel-data'
  import { loadSignals } from '../../db/suggestions-data'
  import { cheminStep } from '../../engine/jour'
  import { sessionKind } from '../../engine/coeur-pages'
  import { DEFI, nextSuggestion, SUG_MAX, type Signal, type SugMemory } from '../../engine/suggestions'
  import { dayKey } from '../../engine/xp'
  import { allySprite } from '../voyage/assets'
  import { apresPages } from '../accueil/anim'
  import { jouer } from '../accueil/sons'
  import { reducedMotion } from '../fx/confetti'
  import { COEUR_FERMEE, incitation } from '../incitations.svelte'
  import { lancer } from './lancer'

  const KEY = 'barza.suggestions'
  const read = (): SugMemory | undefined => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? undefined } catch { return undefined } }
  const write = (m: SugMemory) => { try { localStorage.setItem(KEY, JSON.stringify(m)) } catch { /* stockage indisponible */ } }

  const emblemes = import.meta.glob<string>('./emblemes/*.svg', { query: '?raw', import: 'default' })
  let page = $state<{ signal: Signal; embleme: string; rang: number; sur: number } | undefined>()
  let box = $state<HTMLElement>()
  let busy = false

  // Sortie d'un exercice : après la session du jour terminée, la prochaine suggestion (si la page cœur n'a pas pris la place).
  let prev: 'exercice' | 'jeu' | null = null
  $effect(() => {
    const k = onboarding.open ? null : sessionKind(route.tab, route.sub)
    const was = untrack(() => prev)
    prev = k
    if ((was === 'exercice' || was === 'jeu') && k === null) untrack(() => void apresSortie())
  })
  $effect(() => {
    const on = () => void essayer()
    window.addEventListener(COEUR_FERMEE, on)
    return () => window.removeEventListener(COEUR_FERMEE, on)
  })

  async function apresSortie() {
    await new Promise((r) => setTimeout(r, 1500)) // laisse la page cœur se décider d'abord
    if (incitation.coeur) return
    await essayer()
  }

  async function essayer() {
    if (busy || page) return
    busy = true
    try {
      const day = dayKey(new Date())
      const [h, chemin] = await Promise.all([readHearts(), loadChemin()])
      if (cheminStep(chemin) !== 'fini' || h.count <= 0) return
      // Les défis d'alliés ne viennent qu'après le mini duel du jour (gagné ou joué), jamais avant.
      const duel = await readDuel()
      if (!(duel.won || duel.tries > 0)) return
      const memory = read()
      const signals = await loadSignals()
      const r = nextSuggestion(signals, memory, day)
      if (!r.signal) return
      await apresPages()
      if (incitation.coeur) return
      write(r.memory)
      const embleme = (await emblemes[`./emblemes/${r.signal.cat}.svg`]?.()) ?? ''
      const rang = r.memory.shown.length
      page = { signal: r.signal, embleme, rang, sur: Math.min(SUG_MAX, rang - 1 + r.left) }
      incitation.suggestion = true
    } finally { busy = false }
  }

  function fin() { page = undefined; incitation.suggestion = false }
  function plusTard() {
    const day = dayKey(new Date())
    const m = read()
    write({ day, shown: m?.day === day ? m.shown : [], stopped: true })
    const el = box
    if (!el || reducedMotion()) return fin()
    el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 300 }).finished.then(fin, fin)
  }
  function relever() {
    const s = page?.signal
    fin()
    if (s) void lancer(s)
  }

  // Entrée : flash, l'allié arrive de la droite, la bulle gonfle, l'emblème tourne, le ruban glisse.
  $effect(() => {
    if (!page || !box) return
    const p = box
    void jouer('defi', [12])
    if (reducedMotion()) return
    p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 })
    p.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], { duration: 420 })
    p.querySelector('.ally')?.animate([{ transform: 'translateX(180px) rotate(8deg)' }, { transform: 'translateX(-12px) rotate(-3deg)', offset: 0.7 }, { transform: 'none' }], { duration: 620, delay: 150, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })
    p.querySelector('.bubble')?.animate([{ transform: 'scale(.3)', opacity: 0, transformOrigin: '80% 100%' }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7, transformOrigin: '80% 100%' }, { transform: 'none', transformOrigin: '80% 100%' }], { duration: 480, delay: 700, fill: 'backwards' })
    p.querySelector('.emb')?.animate([{ transform: 'rotate(-200deg) scale(0)' }, { transform: 'rotate(10deg) scale(1.2)', offset: 0.7 }, { transform: 'none' }], { duration: 700, delay: 300, fill: 'backwards' })
    p.querySelector('.ribbon')?.animate([{ transform: 'translateX(-120%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })
  })
  $effect(() => { if (page) box?.querySelector<HTMLElement>('.relever')?.focus({ preventScroll: true }) })
</script>

{#if page}
  {@const d = DEFI[page.signal.cat]}
  <div class="sug" role="dialog" aria-modal="true" aria-label={t('suggestionPages.aria', { cat: d.cat })} bind:this={box} tabindex="-1"
    style="background:linear-gradient(170deg,{d.couleur[1]},{d.couleur[0]})" onkeydown={(e) => { if (e.key === 'Escape') plusTard() }}>
    <div class="top"><span class="ribbon">{t('suggestionPages.ruban')}</span><span class="emb" aria-hidden="true">{@html page.embleme}</span></div>
    <div class="grow g1"></div>
    <div class="bubble"><div class="r" lang={BOOT_TARGET_LANG}>{d.ro}</div><div class="f">{gloss(d)}</div></div>
    <img class="ally" src={allySprite(d.ally, 'content')} alt="" width="170" height="191" />
    <div class="txt"><div class="who">{t('suggestionPages.qui', { nom: d.name, cat: d.cat })}</div><div class="why">{t('suggestionPages.pourquoi', { why: page.signal.why })}</div></div>
    <div class="grow"></div>
    <div class="btns">
      <button class="relever braise" data-fx="aucun" style="color:{d.couleur[0]}" onclick={relever}>{t('suggestionPages.relever')}</button>
      <button class="later" onclick={plusTard}>{t('suggestionPages.plusTard')}</button>
    </div>
    {#if page.sur > 1}
      <div class="pos" role="img" aria-label={t('suggestionPages.position', { rang: page.rang, sur: page.sur })}>{#each Array(page.sur) as _, j}<i class:on={j === page.rang - 1}></i>{/each}</div>
    {/if}
  </div>
{/if}

<style>
  .sug { position: fixed; inset: 0; z-index: 70; display: flex; flex-direction: column; color: #fffdf8; padding: calc(18px + env(safe-area-inset-top)) 18px calc(22px + env(safe-area-inset-bottom)); overflow: auto; outline: none; }
  .top { display: flex; justify-content: space-between; align-items: center; min-height: 44px; }
  .ribbon { display: inline-block; background: #2a1d16; color: #ffe2a8; border-radius: 8px; padding: 3px 10px; font-size: 13px; font-weight: 800; letter-spacing: .06em; }
  .emb { width: 44px; height: 44px; flex: none; }
  .emb :global(svg) { width: 100%; height: 100%; display: block; }
  .grow { flex: 1; min-height: 8px; }
  .g1 { flex: .3; }
  .bubble { position: relative; background: #fffdf8; color: #2b1d12; border-radius: 20px; padding: 12px 14px; box-shadow: 0 6px 16px rgba(0, 0, 0, .18); }
  .bubble::after { content: ''; position: absolute; right: 46px; bottom: -10px; border: 10px solid transparent; border-top-color: #fffdf8; border-bottom: 0; }
  .r { font-size: 19px; font-weight: 800; line-height: 1.2; }
  .f { font-size: 14px; color: #6a5444; margin-top: 3px; }
  .ally { width: 170px; height: auto; align-self: flex-end; margin-top: -4px; }
  .txt { margin-top: -6px; }
  .who { font-weight: 800; font-size: 15px; }
  .why { font-size: 13px; opacity: .9; margin-top: 4px; }
  .btns { display: flex; flex-direction: column; gap: 8px; align-items: stretch; }
  .relever { min-height: 56px; border: 0; border-radius: 999px; background: #fffdf8; font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; }
  .later { min-height: 48px; background: transparent; border: 0; color: #fffdf8; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; }
  .pos { display: flex; justify-content: center; gap: 6px; margin-top: 6px; }
  .pos i { width: 7px; height: 7px; border-radius: 50%; background: rgba(255, 253, 248, .4); }
  .pos i.on { background: #fffdf8; }
</style>
