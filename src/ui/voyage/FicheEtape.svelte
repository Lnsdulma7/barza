<script lang="ts">
  import Cible from '../Cible.svelte'
  import { t } from '../../i18n'
  import { BOOT_TARGET_LANG, gloss, tx } from '../../engine/langs'
  // Fiche d'une étape de « Ta route » : feuille qui monte du bas, ce qu'on y gagne et l'action possible.
  // Même contenu que l'ancienne bulle du chemin (arrivée, coffre, boss d'Apprendre, super boss, retrouvailles).
  import { onMount } from 'svelte'
  import { ALLIES } from '../../db/journey-data'
  import { QUETE } from '../../db/quete-data'
  import { xpMissing, type PathCity, type PathModel, type PathNode } from '../../engine/route-chemin'
  import Cigogne from '../Cigogne.svelte'
  import SonIcone from '../SonIcone.svelte'
  import { objetIcon } from '../coeurs/store'
  import { allySprite, bossSprite, speakAlly } from './assets'
  import { fmt } from './store'

  let { city, node, model, xp, current, finVue, onclose }: { city: PathCity; node: PathNode; model: PathModel; xp: number; current: boolean; /** Le film des retrouvailles a été vu : on peut le revoir. */ finVue: boolean; onclose: () => void } = $props()
  let who = $derived(ALLIES.get(city.stage.greeting.ally))
  let next = $derived(model.cities[city.index + 1])
  const cadre = (s: string) => `« ${s} »`
  let closeBtn = $state<HTMLButtonElement>()
  let opener: Element | null = null
  onMount(() => {
    opener = document.activeElement
    closeBtn?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
      if (opener instanceof HTMLElement) opener.focus()
    }
  })
  let sheetEl = $state<HTMLElement>()
  function trap(e: KeyboardEvent) {
    if (e.key === 'Escape') return onclose()
    if (e.key !== 'Tab' || !sheetEl) return
    const f = [...sheetEl.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')]
    if (!f.length) return
    const first = f[0], last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }
</script>

<svelte:window onkeydown={trap} />
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="veil" onclick={onclose}>
  <div class="sheet" bind:this={sheetEl} role="dialog" aria-modal="true" aria-label={node.title} tabindex="-1" onclick={(e) => e.stopPropagation()}>
    <div class="head">
      {#if node.kind === 'coffre'}
        <img src={objetIcon(node.state === 'done' ? 'coffre-ouvert' : 'coffre')} alt="" width="72" height="72" />
      {:else if node.kind === 'arrivee' && who}
        <img src={allySprite(who.id, 'parle')} alt="" width="76" height="86" />
      {:else if node.bossId}
        <img src={bossSprite(node.bossId, node.state === 'done' ? 'vaincu' : 'defi')} alt="" width="76" height="86" />
      {:else if node.kind === 'finale'}
        <Cigogne humeur="fiere" taille={72} />
      {/if}
      <div><b class="g">{node.title}</b><span class="s">{node.sub}</span></div>
    </div>

    {#if node.kind === 'arrivee' && who}
      <p class="say"><span lang={BOOT_TARGET_LANG} class="ro"><Cible text={city.stage.greeting.ro} {cadre} /></span><span class="fr">{gloss(city.stage.greeting)}</span></p>
    {:else if node.kind === 'super' && node.state !== 'locked'}
      <p class="say"><span lang={BOOT_TARGET_LANG} class="ro"><Cible text={city.city.superBoss.lines.defi.ro} {cadre} /></span><span class="fr">{gloss(city.city.superBoss.lines.defi)}</span></p>
    {:else if node.kind === 'finale' && node.state === 'open'}
      <p class="say"><span lang={BOOT_TARGET_LANG} class="ro"><Cible text={QUETE.story.finale.ro} {cadre} /></span><span class="fr">{gloss(QUETE.story.finale)}</span></p>
    {/if}
    {#if node.kind === 'super'}
      <p class="s">{t('voyage.aGagner', { souvenir: tx(city.city.souvenir.title).toLowerCase(), suite: next ? t('voyage.etLaRoute', { ville: next.stage.name }) : '' })}</p>
    {/if}
    {#if node.state === 'locked' && current && node.thr}<p class="need">{t('voyage.encore', { n: fmt(xpMissing(node, xp)) })}</p>{/if}

    <div class="acts">
      <button class="btn secondary" bind:this={closeBtn} onclick={onclose}>{t('voyage.fermer')}</button>
      {#if node.kind === 'arrivee' && who}
        <button class="btn secondary" onclick={() => speakAlly(who.id, city.stage.greeting.ro)}><SonIcone size={16} /> {t('voyage.ecouter')}</button>
        <a class="btn secondary" href="#/{node.route}">{t('voyage.etape')}</a>
      {:else if node.kind === 'finale' && node.state === 'open' && finVue}
        <a class="btn braise" href="#/accueil/film/{city.stage.id}/fin">{t('filmsVille.revoirFin')}</a>
      {:else if node.state === 'open' && node.route}
        <a class="btn braise" href="#/{node.route}" data-fx={node.kind === 'coffre' ? 'recompense' : undefined}>{node.kind === 'coffre' ? t('voyage.ouvrirCoffre') : node.kind === 'super' ? t('voyage.defier') : t('voyage.combattre')}</a>
      {:else if node.state === 'done' && node.route && node.bossId}
        <a class="btn secondary" href="#/{node.route}">{node.kind === 'super' ? t('voyage.revanche') : t('voyage.rejouer')}</a>
      {:else if node.state === 'done' && node.kind === 'coffre'}
        <button class="btn" disabled>{t('voyage.dejaOuvert')}</button>
      {:else if node.state === 'soon'}
        <button class="btn" disabled>{t('voyage.bientotBouton')}</button>
      {:else if node.state === 'locked' && current && node.thr}
        <a class="btn braise" href="#/accueil/jour">{t('voyage.sessionDuJour')}</a>
      {:else if node.state === 'locked'}
        <button class="btn" disabled>{!city.open ? t('voyage.villeFermee') : node.kind === 'finale' ? t('voyage.apres', { boss: city.city.superBoss.name }) : node.thr ? t('voyage.desXp', { xp: fmt(node.thr) }) : t('voyage.alArrivee')}</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .veil { position: fixed; inset: 0; z-index: 60; background: rgba(20, 12, 8, .45); display: flex; align-items: flex-end; justify-content: center; animation: fade .2s; }
  .sheet { width: 100%; max-width: 560px; background: var(--surface); border-radius: 28px 28px 0 0; padding: 20px 20px calc(20px + env(safe-area-inset-bottom)); animation: rise .28s cubic-bezier(.2, .9, .3, 1); display: flex; flex-direction: column; gap: 10px; }
  .head { display: flex; gap: 14px; align-items: center; }
  .head img { flex: none; }
  .head > div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .g { font-size: 22px; line-height: 1.15; }
  .s { font-size: 14px; color: var(--text-2); }
  p { margin: 0; }
  .say { display: flex; flex-direction: column; gap: 2px; background: var(--surface-2); border-radius: 14px; padding: 10px 12px; }
  .ro { font-weight: 700; }
  .fr { font-size: 14px; color: var(--text-2); }
  .need { font-weight: 700; color: var(--accent); font-size: 14px; }
  .acts { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
  .acts .btn { flex: 1; min-height: 52px; text-decoration: none; white-space: nowrap; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes rise { from { transform: translateY(60%); } }
</style>
