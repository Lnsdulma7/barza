<script lang="ts">
  import { t } from '../../i18n'
  import { getTargetLang, tx } from '../../engine/langs'
  // A1 · Ta route, version « Les îles » (choisie par Léo le 2026-12-25, planche « Ta route en taches de couleur ») :
  // chaque ville est une tache de couleur, comme dans les films d'ouverture. La ville en cours est une grande île où les
  // étapes sont posées sur des socles, avec les empreintes de Barza ; les villes finies et à venir restent petites (celles
  // à venir en papier blanc). Une ville finie se déplie en grande île pour rejouer ses boss. Règles : engine/route-chemin.ts
  // et engine/route-iles.ts.
  import { liveQuery } from 'dexie'
  import { tick } from 'svelte'
  import { db } from '../../db/db'
  import { STAGES } from '../../db/journey-data'
  import { QUETE } from '../../db/quete-data'
  import { readInventory } from '../../db/objets-data'
  import { GRAM_BOSS_BY_ID } from '../../engine/boss'
  import { CONJ_BOSS_TEMPS_BY_ID } from '../../engine/conj-boss'
  import { RETROUVAILLES } from '../../engine/films-ville'
  import { buildPath, xpMissing, type PathNode } from '../../engine/route-chemin'
  import { isleSteps, newlyOpened } from '../../engine/route-iles'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import { objetIcon } from '../coeurs/store'
  import { bossSprite } from './assets'
  import FicheEtape from './FicheEtape.svelte'
  import Ile from './Ile.svelte'
  import { CITY_PAINT, dropUrl, isleUrl } from './iles-assets'
  import { fmt, journeyLive } from './store'

  const j = journeyLive()
  const ach = liveQuery(() => db.achievements.toArray())
  const inv = liveQuery(() => readInventory())

  const bossRoute = (id: string) =>
    STAGES.find((s) => s.boss.id === id)?.boss.route ??
    (GRAM_BOSS_BY_ID.has(id) ? `apprendre/grammaire/boss/${id}` : CONJ_BOSS_TEMPS_BY_ID.has(id) ? `apprendre/conjugaisons/boss-temps/${id}` : undefined)

  let xp = $derived($j?.xp ?? 0)
  let model = $derived($j && $ach && $inv ? buildPath({
    stages: STAGES, quete: QUETE, xp,
    achievements: new Set($ach.map((a) => a.id)),
    chests: new Set($inv.coffres.map((c) => c.key)),
    bossRoute,
  }) : undefined)

  let cities = $derived(model?.cities ?? [])
  let here = $derived(model ? model.cities[model.openIndex] : undefined)
  let hereSteps = $derived(here ? isleSteps(here, model?.current) : [])
  let barStep = $derived(hereSteps.find((s) => s.cur))
  let finale = $derived(cities.at(-1)?.nodes.find((n) => n.kind === 'finale'))
  // Étape montrée dans la barre du bas : celle qui est « À toi ! », sinon les retrouvailles une fois le dernier super boss vaincu.
  let barNode = $derived<PathNode | undefined>(barStep?.node ?? (finale?.state === 'open' ? finale : undefined))
  let barMissing = $derived(barNode ? xpMissing(barNode, xp) : 0)

  // Fiche d'une étape (une seule à la fois) et ville finie dépliée en grande île.
  let sheet = $state<{ city: number; node: PathNode } | null>(null)
  let unfolded = $state<number | null>(null)

  // Ouverture d'une ville : jouée la première fois qu'on revient sur « Ta route » après qu'elle s'est ouverte.
  // Rien au tout premier passage (aucune ville « nouvelle » à montrer).
  const SEEN = () => `storklang.route.vu.${getTargetLang()}`
  let opening = $state(false)
  let placed = false
  const reduce = () => document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches

  function toCur(smooth: boolean) {
    const el = document.querySelector<HTMLElement>('.route .step[data-cur]') ?? document.querySelector<HTMLElement>('.route .here')
    if (!el) return
    const r = el.getBoundingClientRect()
    scrollTo({ top: scrollY + r.top - innerHeight * 0.42, behavior: smooth && !reduce() ? 'smooth' : 'auto' })
  }
  function toCity(k: number) {
    document.getElementById(`v-${k}`)?.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' })
  }

  $effect(() => {
    if (!model || placed) return
    placed = true
    let seen: number | undefined
    try { const v = localStorage.getItem(SEEN()); seen = v === null ? undefined : Number(v) } catch { /* stockage indisponible */ }
    opening = newlyOpened(model, seen) && !reduce()
    try { localStorage.setItem(SEEN(), String(model.openIndex)) } catch { /* stockage indisponible */ }
    const open = model.openIndex
    tick().then(() => (opening ? scrollTo({ top: scrollY + (document.getElementById(`v-${open}`)?.getBoundingClientRect().top ?? 0) - 56 }) : toCur(false)))
  })
</script>

<section class="route">
  <SubHead over={t('profil.accueil')} title={t('voyage.titre')} subtitle={t('voyage.sous', { frere: QUETE.story.brother })} back="#/accueil" />
  {#if model && $j}
    <div class="chips">
      <span class="chip">{t('voyage.xp', { n: fmt(xp) })}</span>
      <span class="chip sv" aria-label={t('voyage.souvenirsAria', { n: model.souvenirs })}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M20 4C11 4 6 10 5 19"/><path d="M20 4c0 8-6 12-12 12"/></svg>
        {t('voyage.souvenirs', { n: model.souvenirs })}
      </span>
    </div>

    <nav class="dots" aria-label={t('voyage.titre')}>
      {#each cities as c, k (c.stage.id)}
        <button class="dot" class:off={!c.open} class:now={k === model.openIndex} style="--c:{CITY_PAINT[k % 8]}" aria-label={c.stage.name} aria-current={k === model.openIndex ? 'step' : undefined} onclick={() => toCity(k)}><i></i></button>
      {/each}
    </nav>

    <div class="scene">
      {#each cities as c, k (c.stage.id)}
        {@const sub = t('voyage.etapeN', { n: k + 1, total: STAGES.length })}
        {#if k === model.openIndex || unfolded === k}
          <section id="v-{k}" class="here">
            <div class="head">
              <div><small>{sub}</small><b>{c.stage.name}</b></div>
              {#if $j.filmsVus.some((f) => f.numero === k + 1)}<a class="btn secondary pill" href="#/accueil/film/{c.stage.id}" aria-label={t('filmsVille.revoir')}>{t('filmsVille.histoire')}</a>{/if}
              {#if k !== model.openIndex}<button class="btn secondary pill" onclick={() => { const k0 = unfolded; unfolded = null; tick().then(() => k0 !== null && toCity(k0)) }}>{t('voyage.fermer')}</button>{/if}
            </div>
            <Ile city={c} steps={k === model.openIndex ? hereSteps : isleSteps(c, undefined, false)} opening={opening && k === model.openIndex} onstep={(node) => (sheet = { city: k, node })} />
          </section>
        {:else if k < model.openIndex}
          <section id="v-{k}" class="row" class:right={k % 2 === 1}>
            <button class="pic" aria-label={c.stage.name} aria-expanded="false" onclick={() => { unfolded = k; tick().then(() => toCity(k)) }}><img src={isleUrl('petite', k)} alt="" /></button>
            <div class="tx"><small>{sub}</small><b>{c.stage.name}</b><span class="cond">{t('voyage.souvenirTrouve', { souvenir: tx(c.city.souvenir.title).toLowerCase() })}</span></div>
          </section>
        {:else}
          <section id="v-{k}" class="row" class:right={k % 2 === 1} class:next={k === model.openIndex + 1}>
            <div class="pic"><img class="blanc" src={isleUrl('petite', k, true)} alt="" /></div>
            <div class="tx">
              <small>{k === model.openIndex + 1 ? t('voyage.ensuiteCourt') : sub}</small><b>{c.stage.name}</b>
              <span class="cond"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg> {t('voyage.desXp', { xp: fmt(c.stage.xp) })}<br />{t('voyage.etVaincu', { boss: model.cities[k - 1].city.superBoss.name })}</span>
            </div>
          </section>
        {/if}
        {#if k < cities.length - 1}
          <div class="drops" aria-hidden="true">
            <img class="blanc-{k + 1 > model.openIndex}" src={dropUrl(k + 1, k + 1 > model.openIndex)} alt="" width="60" height="40" style="translate:{k % 2 ? -34 : 34}px 0" />
            <img class="blanc-{k + 1 > model.openIndex}" src={dropUrl(k + 1, k + 1 > model.openIndex)} alt="" width="40" height="27" style="translate:{k % 2 ? -2 : 2}px 0" />
          </div>
        {/if}
      {/each}
      {#if finale}
        <button class="end" onclick={() => (sheet = { city: cities.length - 1, node: finale })}>
          <Cigogne humeur="fiere" taille={64} />
          <b>{t('voyageMoteur.freretAttend', { frere: QUETE.story.brother })}</b>
        </button>
      {/if}
    </div>

    {#if barNode}
      <div class="bar">
        <button class="q" aria-label={t('voyage.revenirAria')} onclick={() => toCur(true)}>
          {#if barNode.kind === 'coffre'}<img src={objetIcon('coffre')} alt="" width="46" height="46" />
          {:else if barNode.bossId}<img src={bossSprite(barNode.bossId, 'defi')} alt="" width="44" height="50" />
          {:else}<Cigogne humeur="fiere" taille={46} />{/if}
          <span><b>{barNode.title}</b><small>{barMissing ? t('voyage.encore', { n: fmt(barMissing) }) : barNode.sub}</small></span>
        </button>
        {#if barNode.kind === 'finale'}
          <button class="btn braise go" onclick={() => (sheet = { city: cities.length - 1, node: barNode })}>{t('voyageMoteur.retrouvailles')}</button>
        {:else if barNode.state === 'open' && barNode.route}
          <a class="btn braise go" href="#/{barNode.route}" data-fx={barNode.kind === 'coffre' ? 'recompense' : undefined}>{barNode.kind === 'coffre' ? t('voyage.ouvrirCoffre') : barNode.kind === 'super' ? t('voyage.defier') : t('voyage.combattre')}</a>
        {:else if barNode.state === 'locked'}
          <a class="btn braise go" href="#/accueil/jour">{t('voyage.sessionDuJour')}</a>
        {/if}
      </div>
    {/if}

    {#if sheet}
      {@const c = model.cities[sheet.city]}
      <FicheEtape city={c} node={sheet.node} {model} {xp} current={sheet.node.key === barNode?.key} finVue={$j.filmsVus.some((f) => f.numero === RETROUVAILLES)} onclose={() => (sheet = null)} />
    {/if}
  {/if}
</section>

<style>
  .route { display: flex; flex-direction: column; gap: 10px; padding-bottom: calc(96px + env(safe-area-inset-bottom)); }
  .chips { display: flex; gap: 8px; flex-wrap: wrap; }
  .chip { display: inline-flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 700; padding: 6px 12px; border-radius: 999px; background: var(--surface-2); }
  .chip.sv { color: var(--ocre); }
  .dots { position: sticky; top: env(safe-area-inset-top); z-index: 8; display: flex; justify-content: space-between; padding: 2px 4px; margin: 0 -4px; background: var(--bg); border-bottom: 1px solid var(--line); }
  .dot { border: 0; background: none; width: 40px; height: 44px; padding: 0; display: grid; place-items: center; }
  .dot i { display: block; width: 26px; height: 19px; border-radius: 54% 46% 58% 42% / 56% 52% 48% 44%; background: var(--c); box-shadow: 0 2px 0 color-mix(in srgb, var(--c), #4a2c50 28%); }
  .dot.off i { background: var(--surface); box-shadow: 0 2px 0 var(--line), inset 0 0 0 1px var(--line); }
  .dot.now i { width: 36px; height: 27px; }
  .scene { max-width: 430px; width: 100%; margin: 0 auto; overflow-x: clip; }
  section { scroll-margin-top: 56px; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 8px 0; position: relative; z-index: 4; }
  .head div { display: flex; flex-direction: column; min-width: 0; }
  small { font-size: 13px; font-weight: 600; color: var(--text-2); line-height: 1.35; }
  .head b { font-family: var(--font-title); font-size: 30px; line-height: 1.1; font-weight: 800; }
  .head div { flex: 1; }
  .pill { min-height: 44px; padding: 0 16px; font-size: 14px; flex: none; text-decoration: none; }
  .row { display: flex; align-items: center; gap: 2px; min-height: 176px; padding: 0 6px; }
  .row.right { flex-direction: row-reverse; }
  .pic { flex: none; width: min(242px, 60%); aspect-ratio: 242 / 168; border: 0; background: none; padding: 0; }
  .pic img { width: 100%; height: auto; display: block; }
  .tx { flex: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .tx b { font-family: var(--font-title); font-size: 20px; line-height: 1.15; font-weight: 800; }
  .cond { display: block; font-size: 13px; line-height: 1.35; color: var(--text-2); margin-top: 4px; }
  .row.next, .row.next.right { flex-direction: column; align-items: stretch; gap: 0; }
  .next .pic { width: 100%; order: 2; }
  .next .tx { padding: 0 18px; order: 1; }
  .next .tx b { font-size: 26px; }
  .drops { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 4px 0; }
  .drops img { display: block; }
  :global(:root:not([data-theme='ivoire'])) .blanc, :global(:root:not([data-theme='ivoire'])) .blanc-true { filter: brightness(.42) saturate(.9); }
  .end { display: flex; flex-direction: column; align-items: center; gap: 6px; border: 0; background: none; padding: 10px 40px 24px; text-align: center; color: var(--text); font-size: 17px; }
  .bar { position: fixed; left: 0; right: 0; bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom)); z-index: 30; display: flex; align-items: center; gap: 10px; padding: 10px 16px; background: var(--surface); border-top: 1px solid var(--line); }
  .q { flex: 1; min-width: 0; display: flex; gap: 10px; align-items: center; border: 0; background: none; padding: 0; text-align: left; min-height: 52px; color: var(--text); }
  .q img { flex: none; }
  .q span { display: flex; flex-direction: column; min-width: 0; }
  .q b { font-size: 17px; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .go { flex: none; min-height: 52px; text-decoration: none; }
</style>
