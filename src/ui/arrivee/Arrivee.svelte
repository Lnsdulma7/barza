<script lang="ts">
  // Pages d'arrivée (v0.40, VALIDÉES par Léo le 2026-12-17) : à l'ouverture, après l'écran d'ouverture et la page de fête,
  // jusqu'à 3 pages plein écran qui s'enchaînent : Retour ou Gel, Cap, Revanche, Série (jamais de bandeau d'accueil).
  // « Plus tard » passe à la suivante, « Tout passer » (dès la 2e page) et le retour Android ferment tout.
  // Jamais de récompense du temps passé ni de reproche. Animations réduites : pages fixes, sans canvas.
  import { t } from '../../i18n'
  import { onDestroy, tick } from 'svelte'
  import { fade } from 'svelte/transition'
  import type { ArriveePage } from '../../engine/arrivee'
  import { loadArrivees, loadFaciles, loadVerbe, markArriveeVue, type MotFacile } from '../../db/arrivee-data'
  import { fetesFinies, finArrivee } from '../splash/fin'
  import { reducedMotion } from '../fx/confetti'
  import { go, route } from '../router.svelte'
  import './arrivee.css'
  import { ArriveeAudio } from './audio'
  import CapPage from './CapPage.svelte'
  import GelPage from './GelPage.svelte'
  import RetourPage from './RetourPage.svelte'
  import RevanchePage from './RevanchePage.svelte'
  import SeriePage from './SeriePage.svelte'

  interface Current { page: ArriveePage; audio: ArriveeAudio; faciles: MotFacile[]; verbe?: { inf: string; forme: string } }

  let pages = $state<ArriveePage[]>([])
  let idx = $state(0)
  let cur = $state<Current>()
  let rm = $state(false)
  let pushed = false
  let started = false
  let closed = false
  const titleId = 'ar-titre'

  // Une seule décision, à la fin de l'écran d'ouverture et de la page de fête, et seulement sur l'accueil.
  $effect(() => {
    if (started) return
    started = true
    void fetesFinies().then(async () => {
      if (route.tab !== 'accueil' || route.sub !== '') { finArrivee(); return }
      let list: ArriveePage[] = []
      try { list = await loadArrivees() } catch { list = [] }
      if (!list.length || closed) { finArrivee(); return }
      rm = reducedMotion()
      pages = list
      history.pushState({ arrivee: 1 }, '', location.href)
      pushed = true
      addEventListener('popstate', onPop)
      document.addEventListener('visibilitychange', onHidden)
      await show(0)
    })
  })

  async function show(i: number) {
    const page = pages[i]
    if (!page) return close()
    const audio = new ArriveeAudio()
    const [, faciles, verbe] = await Promise.all([
      page.kind === 'retour' ? Promise.resolve() : audio.start(),
      page.kind === 'retour' ? loadFaciles() : Promise.resolve([] as MotFacile[]),
      page.kind === 'revanche' ? loadVerbe(page.verbId, page.tense) : Promise.resolve(undefined),
    ])
    if (closed) { audio.stop(); return }
    cur?.audio.stop()
    // Le Retour compte comme vu quand sa scène démarre (voir `retourPret`) : sans ses images, il revient à la prochaine ouverture.
    if (page.kind !== 'retour') void markArriveeVue(page.marks)
    idx = i
    cur = { page, audio, faciles, verbe }
    await tick()
    document.getElementById(titleId)?.focus({ preventScroll: true })
  }

  function close() {
    if (closed) return
    closed = true
    cur?.audio.stop()
    cur = undefined
    pages = []
    removeEventListener('popstate', onPop)
    document.removeEventListener('visibilitychange', onHidden)
    finArrivee()
  }
  function onPop() { pushed = false; close() }
  function onHidden() { if (document.hidden) cur?.audio.stop() }
  /** Ferme tout : par le retour de l'historique (qui rappelle onPop) ou directement. */
  function toutPasser() {
    if (pushed) history.back()
    else close()
  }
  function plusTard() {
    if (idx < pages.length - 1) void show(idx + 1)
    else toutPasser()
  }
  function action(dest: () => void) {
    pushed = false
    close()
    dest()
  }
  function retourPret() {
    if (cur?.page.kind === 'retour') void markArriveeVue(cur.page.marks)
  }
  function destination(p: ArriveePage, faciles: MotFacile[]) {
    if (p.kind === 'retour') return () => (faciles.length ? go('reviser', 'douce') : go('reviser'))
    if (p.kind === 'gel') return () => go('accueil', 'jour')
    if (p.kind === 'cap') return () => go('reviser', 'cartes')
    if (p.kind === 'revanche') return () => go('apprendre', `conjugaisons/verbe/${encodeURIComponent(p.verbId)}`)
    return () => go('accueil', 'jour')
  }
  onDestroy(() => {
    closed = true
    cur?.audio.stop()
    removeEventListener('popstate', onPop)
    document.removeEventListener('visibilitychange', onHidden)
  })
</script>

{#if cur}
  <div class="ar" class:clair={cur.page.kind === 'retour'} role="dialog" aria-modal="true" aria-labelledby={titleId}>
    {#key cur.page.key}
      <div class="pgwrap" in:fade={{ duration: rm ? 0 : 240 }} out:fade={{ duration: rm ? 0 : 160 }}>
        {#if cur.page.kind === 'retour'}
          <RetourPage faciles={cur.faciles} {titleId} onaction={() => action(destination(cur!.page, cur!.faciles))} onlater={plusTard} onpret={retourPret} onpanne={plusTard} />
        {:else if cur.page.kind === 'gel'}
          <GelPage page={cur.page} {rm} audio={cur.audio} {titleId} onaction={() => action(destination(cur!.page, cur!.faciles))} onlater={plusTard} />
        {:else if cur.page.kind === 'serie'}
          <SeriePage page={cur.page} {rm} audio={cur.audio} {titleId} onaction={() => action(destination(cur!.page, cur!.faciles))} onlater={plusTard} />
        {:else if cur.page.kind === 'cap'}
          <CapPage page={cur.page} {rm} audio={cur.audio} {titleId} onaction={() => action(destination(cur!.page, cur!.faciles))} onlater={plusTard} />
        {:else}
          <RevanchePage page={cur.page} inf={cur.verbe?.inf ?? ''} forme={cur.verbe?.forme ?? ''} {rm} audio={cur.audio} {titleId} onaction={() => action(destination(cur!.page, cur!.faciles))} onlater={plusTard} />
        {/if}
      </div>
    {/key}
    {#if pages.length > 1}
      <div class="dots" aria-label={t('arrivee.pageAria', { n: idx + 1, total: pages.length })}>{#each pages as _, i (i)}<i class:on={i === idx}></i>{/each}</div>
    {/if}
    {#if idx >= 1}
      <button class="skip" onclick={toutPasser} aria-label={t('arrivee.passerAria')}>{t('arrivee.toutPasser')}</button>
    {/if}
  </div>
{/if}

<style>
  .ar { position: fixed; inset: 0; z-index: 998; background: var(--bg); color: var(--text); }
  .pgwrap { position: absolute; inset: 0; }
  .dots { position: absolute; top: calc(18px + env(safe-area-inset-top)); left: 0; right: 0; display: flex; gap: 6px; justify-content: center; z-index: 20; pointer-events: none; }
  .dots i { width: 8px; height: 8px; border-radius: 50%; background: rgba(246, 238, 228, .3); }
  .dots i.on { background: var(--ocre); }
  /* Le Retour est sur fond blanc dans tous les thèmes : points et « Tout passer » passent en encre. */
  .clair .dots i { background: rgba(42, 29, 22, .22); }
  .clair .dots i.on { background: #c4402f; }
  .clair .skip { color: #6b5a4c; text-shadow: none; }
  .skip {
    position: absolute; top: calc(6px + env(safe-area-inset-top)); right: 6px; z-index: 21; min-height: 48px; padding: 0 14px;
    background: none; border: 0; color: var(--text-2); font: inherit; font-weight: 700; font-size: 14px; cursor: pointer; text-shadow: 0 1px 3px rgba(0, 0, 0, .7);
  }
</style>
