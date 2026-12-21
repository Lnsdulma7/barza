<script lang="ts">
  // Pages « regagner un cœur » (v0.45) : à la sortie d'un exercice, avec 3 cœurs ou moins, une page plein écran propose un jeu qui rend +1 cœur
  // (le jeu bonus d'abord, sinon le Jeu du jour de Vulpița). Règles dans engine/coeur-pages.ts. « Jouer » mène à la page de présentation du jeu.
  import { t } from '../../i18n'
  import type { MessageKey } from '../../i18n'
  import { fr } from '../../i18n/fr'
  import { untrack } from 'svelte'
  import { route, go } from '../router.svelte'
  import { onboarding } from '../onboarding/state.svelte'
  import { readHearts } from '../../db/hearts-data'
  import { loadChemin } from '../../db/jour-data'
  import { cheminStep } from '../../engine/jour'
  import { bonusAvailable, minigameAvailable } from '../../engine/hearts'
  import { BONUS } from '../../engine/bonus'
  import { choisirPage, routeOf, sessionKind, type PageGame, type PageMemory } from '../../engine/coeur-pages'
  import { dayKey } from '../../engine/xp'
  import { apresPages } from '../accueil/anim'
  import { jouer } from '../accueil/sons'
  import { reducedMotion } from '../fx/confetti'
  import CoeursLigne from './CoeursLigne.svelte'
  import { objetIcon } from './store'
  import { COEUR_FERMEE, incitation } from '../incitations.svelte'
  import './pages/art.css'

  const KEY = 'barza.coeurpages'
  const read = (): PageMemory | undefined => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? undefined } catch { return undefined } }
  const write = (m: PageMemory) => { try { localStorage.setItem(KEY, JSON.stringify(m)) } catch { /* stockage indisponible */ } }

  // Fiches des jeux : fond, texte d'accueil et ce qu'ils font réviser.
  interface Fiche { kind: string; host: string; title: string; ro: string; fr: string; learns: string; bg: string }
  const VULP = (title: string, ro: string, fr: string, learns: string, bg: string): Fiche => ({ kind: t('coeurPages.jeuDuJour'), host: t('coeurPages.vulpita'), title, ro, fr, learns, bg })
  const BG: Record<string, string> = {
    vendange: 'linear-gradient(180deg,#2f6a3e,#4f9a5a)', marche: 'linear-gradient(180deg,#2f5a3a,#6a8a3a)',
    drum: 'linear-gradient(180deg,#2f4a86,#5d7cc4)', placinte: 'linear-gradient(180deg,#9a5a22,#d08a3e)',
    cosuri: 'linear-gradient(180deg,#4a3278,#7a5ab0)', hora: 'linear-gradient(180deg,#8a2a24,#c8433d)',
  }
  const HOTE = (id: string) => (id in fr.coeurPages.hotes ? t(`coeurPages.hotes.${id}` as MessageKey) : id)
  function fiche(g: PageGame): Fiche {
    if (g === 'vendange') return VULP(t('coeurPages.vendange.titre'), t('coeurPages.vendange.ro'), t('coeurPages.vendange.fr'), t('coeurPages.vendange.apprend'), BG.vendange)
    if (g === 'marche') return VULP(t('coeurPages.marche.titre'), t('coeurPages.marche.ro'), t('coeurPages.marche.fr'), t('coeurPages.marche.apprend'), BG.marche)
    const b = BONUS[g]
    return { kind: t('coeurPages.jeuBonus'), host: HOTE(b.host), title: b.title, ro: b.ro, fr: b.fr, learns: b.learns, bg: BG[g] }
  }

  const arts = import.meta.glob<string>('./pages/*.svg', { query: '?raw', import: 'default' })

  let page = $state<{ game: PageGame; count: number; svg: string } | undefined>()
  let box = $state<HTMLElement>()

  // Sortie d'exercice = on passe d'un écran d'exercice à un écran qui n'en est pas un (jamais depuis un jeu).
  let prev: 'exercice' | 'jeu' | null = null
  $effect(() => {
    const k = onboarding.open ? null : sessionKind(route.tab, route.sub)
    const was = untrack(() => prev)
    prev = k
    if (was === 'exercice' && k === null) untrack(() => void sortie())
  })

  async function sortie() {
    await new Promise((r) => setTimeout(r, 700)) // laisse les cœurs rendus se poser
    const day = dayKey(new Date())
    const [h, chemin] = await Promise.all([readHearts(), loadChemin()])
    const unlocked = cheminStep(chemin) === 'fini'
    const r = choisirPage({ day, count: h.count, bonusUnlocked: unlocked, bonusAvailable: bonusAvailable(h, day), jeuAvailable: minigameAvailable(h, day) }, read())
    write(r.memory)
    if (!r.game) return
    await apresPages()
    const svg = (await arts[`./pages/${r.game}.svg`]?.())?.replace('class="art ', 'class="art go ') ?? ''
    page = { game: r.game, count: h.count, svg }
    incitation.coeur = true
  }

  function fin(plusTard: boolean) {
    page = undefined
    incitation.coeur = false
    if (plusTard) window.dispatchEvent(new CustomEvent(COEUR_FERMEE))
  }
  function close() {
    const el = box
    if (!el || reducedMotion()) { fin(true); return }
    el.animate([{ transform: 'none' }, { transform: 'translateY(105%)' }], { duration: 320, easing: 'ease-in' }).finished.then(() => fin(true), () => fin(true))
  }
  function jouerMaintenant() {
    const g = page?.game
    fin(false)
    if (g) go('accueil', routeOf(g))
  }

  // Entrée de la page : glisse du bas, illustration qui se déplie, textes en cascade, bouton qui pulse ; son d'invitation du jeu.
  $effect(() => {
    if (!page || !box) return
    const p = box, g = page.game
    void jouer(g, [15, 80, 15])
    if (reducedMotion()) return
    p.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(-2%)', offset: 0.7 }, { transform: 'translateY(0)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' })
    p.querySelector('.ill')?.animate([{ transform: 'scale(.85) rotate(-3deg)', opacity: 0 }, { transform: 'scale(1.03) rotate(1deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 600, delay: 260, easing: 'ease-out', fill: 'backwards' })
    p.querySelectorAll('.k, .ro, .fr, .ln').forEach((e, i) => e.animate([{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 420 + i * 90, easing: 'ease-out', fill: 'backwards' }))
    const bt = p.querySelector('.jouer')
    bt?.animate([{ transform: 'scale(.8)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 480, delay: 820, easing: 'ease-out', fill: 'backwards' })
    bt?.animate([{ boxShadow: '0 0 0 0 rgba(255,240,200,0)' }, { boxShadow: '0 0 22px 6px rgba(255,240,200,.55)' }, { boxShadow: '0 0 0 0 rgba(255,240,200,0)' }], { duration: 1300, delay: 1500, iterations: 2 })
  })
  $effect(() => { if (page) box?.querySelector<HTMLElement>('.jouer')?.focus({ preventScroll: true }) })
</script>

{#if page}
  {@const f = fiche(page.game)}
  <div class="coeurpage" role="dialog" aria-modal="true" aria-label={t('coeurPages.aria', { kind: f.kind, titre: f.title })} bind:this={box} style="background:{f.bg}"
    onkeydown={(e) => { if (e.key === 'Escape') close() }} tabindex="-1">
    <div class="top"><CoeursLigne count={page.count} size={22} /><span class="why">{t('coeurPages.plusQue', { n: page.count })}</span></div>
    <div class="ill" aria-hidden="true">{@html page.svg}</div>
    <div class="k">{t('coeurPages.kicker', { kind: f.kind, titre: f.title })} <span class="chip"><img src={objetIcon('coeur')} alt="" width="14" height="14" />+1</span></div>
    <div class="ro" lang="ro">{f.ro}</div>
    <div class="fr">{f.fr}</div>
    <div class="ln">{t('coeurPages.avec', { hote: f.host, apprend: f.learns })}</div>
    <div class="grow"></div>
    <div class="btns">
      <button class="light jouer braise" data-fx="aucun" onclick={jouerMaintenant}>{t('coeurPages.jouer')}</button>
      <button class="later" onclick={close}>{t('coeurPages.plusTard')}</button>
    </div>
  </div>
{/if}

<style>
  .coeurpage { position: fixed; inset: 0; z-index: 70; display: flex; flex-direction: column; color: #fffdf8; padding: calc(18px + env(safe-area-inset-top)) 18px calc(22px + env(safe-area-inset-bottom)); overflow: auto; outline: none; }
  .top { display: flex; justify-content: space-between; align-items: center; min-height: 36px; }
  .why { font-size: 13px; font-weight: 700; }
  .ill { border-radius: 20px; overflow: hidden; line-height: 0; margin-top: 12px; box-shadow: 0 6px 18px rgba(0, 0, 0, .18); }
  .k { font-size: 13px; font-weight: 800; letter-spacing: .02em; margin-top: 16px; opacity: .9; }
  .chip { display: inline-flex; align-items: center; gap: 6px; background: rgba(255, 253, 248, .2); border-radius: 999px; padding: 3px 10px; font-size: 13px; font-weight: 800; }
  .ro { font-size: 26px; font-weight: 800; line-height: 1.15; margin-top: 4px; }
  .fr { font-size: 16px; margin-top: 4px; opacity: .9; }
  .ln { font-size: 14px; margin-top: 8px; opacity: .85; }
  .grow { flex: 1; min-height: 14px; }
  .btns { display: flex; flex-direction: column; gap: 8px; align-items: stretch; }
  .light { min-height: 56px; border: 0; border-radius: 999px; background: #fffdf8; color: #2b1d12; font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; }
  .later { min-height: 48px; background: transparent; border: 0; color: #fffdf8; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; }
</style>
