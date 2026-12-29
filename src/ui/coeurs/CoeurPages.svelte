<script lang="ts">
  // Pages « regagner un cœur » (v0.45) : à la sortie d'un exercice, avec moins de 3 cœurs, une page plein écran propose le Jeu du jour de Vulpita (+2 cœurs)
  // Règles dans engine/coeur-pages.ts. « Jouer » mène à la page de présentation du jeu.
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { ruleOfDay } from '../../engine/minijeu'
  import { sansTraduction } from '../../engine/phrases-langue'
  import { vulpitaDit } from '../../engine/vulpita-phrases'
  import { untrack } from 'svelte'
  import { route, go } from '../router.svelte'
  import { onboarding } from '../onboarding/state.svelte'
  import { readHearts } from '../../db/hearts-data'
  import { db } from '../../db/db'
  import { minigameAvailable } from '../../engine/hearts'
  import { choisirPage, routeOf, sessionKind, type PageGame, type PageMemory } from '../../engine/coeur-pages'
  import { dayKey } from '../../engine/xp'
  import { apresPages } from '../accueil/anim'
  import { jouer } from '../accueil/sons'
  import { reducedMotion } from '../fx/confetti'
  import CoeursLigne from './CoeursLigne.svelte'
  import { objetIcon } from './store'
  import { COEUR_FERMEE, incitation } from '../incitations.svelte'
  import VulpScene from '../minijeu/VulpScene.svelte'

  const KEY = 'barza.coeurpages'
  const read = (): PageMemory | undefined => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? undefined } catch { return undefined } }
  const write = (m: PageMemory) => { try { localStorage.setItem(KEY, JSON.stringify(m)) } catch { /* stockage indisponible */ } }

  // Fiches des jeux : fond, texte d'accueil et ce qu'ils font réviser.
  interface Fiche { kind: string; host: string; title: string; ro: string; fr: string; learns: string; bg: string }
  const VULP = (title: string, ro: string, fr: string, learns: string, bg: string): Fiche => ({ kind: t('coeurPages.jeuDuJour'), host: t('coeurPages.vulpita'), title, ro, fr, learns, bg })
  const BG: Record<string, string> = {
    vendange: 'linear-gradient(180deg,#2f6a3e,#4f9a5a)', marche: 'linear-gradient(180deg,#2f5a3a,#6a8a3a)',
  }
  function fiche(g: PageGame): Fiche {
    const regle = ruleOfDay(dayKey(new Date()))
    if (g === 'vendange') return VULP(t('coeurPages.vendange.titre'), regle.ro, regle.title, t('coeurPages.vendange.apprend'), BG.vendange)
    return VULP(t('coeurPages.marche.titre'), vulpitaDit('marche'), sansTraduction() ? '' : t('coeurPages.marche.fr'), t('coeurPages.marche.apprend'), BG.marche)
  }

  let page = $state<{ game: PageGame; count: number } | undefined>()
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
    // Entre-temps on est peut-être déjà dans un jeu ou un exercice (bouton « Jouer avec Vulpita » de l'écran « Plus de cœurs ») : pas de page par-dessus.
    if (sessionKind(route.tab, route.sub) !== null) return
    const day = dayKey(new Date())
    const [h, settings] = await Promise.all([readHearts(), db.settings.get('me')])
    const r = choisirPage({ day, count: h.count, silent: settings?.silent === true, jeuAvailable: minigameAvailable(h, day) }, read())
    write(r.memory)
    if (!r.game) return
    await apresPages()
    page = { game: r.game, count: h.count }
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
    <div class="ill"><VulpScene /></div>
    <div class="k">{t('coeurPages.kicker', { kind: f.kind, titre: f.title })} <span class="chip"><img src={objetIcon('coeur')} alt="" width="14" height="14" />+2</span></div>
    <div class="ro" lang={getTargetLang()}>{f.ro}</div>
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
  /* Petits écrans : la clairière rétrécit pour que « Jouer » reste visible, Vulpita toujours en entier. */
  .ill :global(.vscene) { aspect-ratio: auto !important; height: clamp(120px, min(calc(min(100vw - 36px, 560px) / 1.3), calc(50dvh - 140px)), 420px); }
  .ill { flex: none; align-self: center; width: min(100%, 560px, max(228px, calc((50dvh - 140px) * 1.9))); border-radius: 20px; overflow: hidden; line-height: 0; margin-top: 12px; box-shadow: 0 6px 18px rgba(0, 0, 0, .18); }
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
