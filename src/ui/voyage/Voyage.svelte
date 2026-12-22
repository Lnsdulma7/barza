<script lang="ts">
  import { t } from '../../i18n'
  import { BOOT_TARGET_LANG, gloss, tx } from '../../engine/langs'
  // A1 · Ta route, version « Sentier plié » (choisie par Léo le 2026-12-18, planche « Ta route en cheminement ») :
  // un chemin en S qui part de Chișinău en haut et descend ville après ville jusqu'à Ungheni, comme un chemin de
  // leçons. Chaque ville a sa bande de couleur collée en haut ; ses étapes sont en papier plié ; Barza se tient à
  // côté de l'étape « À toi ! ». La page s'ouvre sur ta position, un bouton y ramène. Règles : engine/route-chemin.ts.
  import { liveQuery } from 'dexie'
  import { onMount, tick } from 'svelte'
  import { db } from '../../db/db'
  import { ALLIES, STAGES } from '../../db/journey-data'
  import { QUETE } from '../../db/quete-data'
  import { readInventory } from '../../db/objets-data'
  import { GRAM_BOSS_BY_ID } from '../../engine/boss'
  import { CONJ_BOSS_TEMPS_BY_ID } from '../../engine/conj-boss'
  import { buildPath, xpMissing, type PathCity, type PathNode } from '../../engine/route-chemin'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import SonIcone from '../SonIcone.svelte'
  import { allySprite, bossSprite, speakAlly } from './assets'
  import { CITY_COL, glyph, paperNode } from './papier'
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

  // Le chemin ondule : décalage horizontal de chaque étape (en unités de 92 px), continu d'une ville à l'autre.
  const OFF = [0, 0.55, 0.95, 0.55, 0, -0.55, -0.95, -0.55]
  const DX = 92
  const PALE = '#cfc4b0'
  const radius = (n: PathNode) => (n.kind === 'super' ? 42 : n.bossId ? 34 : 30)
  const step = (n: PathNode) => (n.kind === 'super' ? 124 : 116)

  interface Placed { n: PathNode; x: number; y: number; r: number }
  function place(c: PathCity, start: number): { items: Placed[]; h: number } {
    let y = 64
    const items = c.nodes.map((n, k) => {
      if (n.kind === 'super') y += 22
      const p = { n, x: OFF[(start + k) % 8], y, r: radius(n) }
      y += step(n)
      return p
    })
    return { items, h: y - 40 }
  }
  let layout = $derived.by(() => {
    if (!model) return []
    let g = 0
    return model.cities.map((c) => { const l = place(c, g); g += c.nodes.length; return { c, ...l } })
  })

  function colorOf(c: PathCity, n: PathNode): string {
    if (n.state === 'locked' || n.state === 'soon') return PALE
    if (n.kind === 'super') return '#b23827'
    if (n.kind === 'finale') return '#c9962e'
    if (n.kind === 'coffre') return '#d08a2a'
    return CITY_COL[c.stage.id] ?? '#c4402f'
  }
  const glyphOf = (n: PathNode) => (n.state === 'locked' ? 'cadenas' : n.kind === 'arrivee' ? 'parle' : n.kind === 'culture' ? 'livre' : n.kind === 'coffre' ? 'coffre' : 'nid')
  // Le fil est cousu jusqu'à l'étape « À toi ! » : les étapes faites et celles « bientôt » ne l'arrêtent pas.
  const passed = (n: PathNode) => n.state === 'done' || (n.state === 'soon' && n.key !== model?.current)
  const sides = (n: number) => (n === 0 ? 1 : n > 0 ? -1 : 1)
  const curve = (a: Placed, b: Placed) => `M${a.x * DX} ${a.y} C${a.x * DX} ${a.y + 52} ${b.x * DX} ${b.y - 52} ${b.x * DX} ${b.y}`

  // Fiche d'étape ouverte au toucher (une seule à la fois).
  let openKey = $state<string | null>(null)
  function toggle(key: string, e: Event) { e.stopPropagation(); openKey = openKey === key ? null : key }

  // Ouverture sur ta position ; bouton pour y revenir quand elle sort de l'écran.
  let fab = $state<'' | 'up' | 'down'>('')
  const curEl = () => document.querySelector<HTMLElement>('.route .nd.cur')
  function toCur(smooth: boolean) {
    const el = curEl()
    if (!el) return
    const r = el.getBoundingClientRect()
    const reduce = document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches
    scrollTo({ top: scrollY + r.top - innerHeight * 0.42, behavior: smooth && !reduce ? 'smooth' : 'auto' })
  }
  function onScroll() {
    const el = curEl()
    if (!el) { fab = ''; return }
    const r = el.getBoundingClientRect()
    fab = r.bottom < 70 ? 'up' : r.top > innerHeight - 90 ? 'down' : ''
  }
  let placed = false
  $effect(() => {
    if (model && !placed) { placed = true; tick().then(() => { toCur(false); onScroll() }) }
  })
  onMount(() => {
    const close = () => (openKey = null)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('click', close)
    return () => { removeEventListener('scroll', onScroll); removeEventListener('click', close) }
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

    {#each layout as L (L.c.stage.id)}
      {@const c = L.c}
      {@const col = CITY_COL[c.stage.id]}
      {@const prev = model.cities[c.index - 1]}
      <div class="city" class:lk={!c.open} style="--c:{col}">
        <div class="band">
          <span class="bt"><span class="et">{t('voyage.etapeSur', { n: c.index + 1, total: STAGES.length, slogan: tx(c.stage.tagline) })}</span><b>{c.stage.name}</b></span>
          {#if c.open}
            <a class="btn secondary pill" href="#/accueil/etape/{c.stage.id}">{t('voyage.voir')}</a>
          {:else}
            <span class="bl">{@html glyph('cadenas', 18, 'currentColor')}<span>{t('voyage.desXp', { xp: fmt(c.stage.xp) })}<br />{t('voyage.etVaincu', { boss: prev?.city.superBoss.name ?? '' })}</span></span>
          {/if}
        </div>

        <div class="path" style="height:{L.h + (openKey?.startsWith(c.stage.id + ':') ? 170 : 0)}px">
          <svg class="thread" viewBox="-195 0 390 {L.h}" style="height:{L.h}px" aria-hidden="true">
            {#each L.items.slice(1) as b, k (b.n.key)}
              {@const a = L.items[k]}
              <path d={curve(a, b)} class:on={passed(a.n) && (passed(b.n) || b.n.key === model.current)} />
            {/each}
          </svg>

          {#each L.items as p (p.n.key)}
            {@const n = p.n}
            {@const cur = n.key === model.current}
            <button class="nd {n.state}" class:cur class:sup={n.kind === 'super'} style="left:calc(50% + {p.x * DX}px);top:{p.y}px;--r:{p.r}px"
              aria-label={t('voyage.noeudAria', { titre: n.title, etat: n.state === 'done' ? t('voyage.fait') : n.state === 'soon' ? t('voyage.bientot') : n.state === 'locked' ? t('voyage.ferme') : t('voyage.ouvert') })} aria-expanded={openKey === n.key}
              onclick={(e) => toggle(n.key, e)}>
              {@html paperNode(p.r, colorOf(c, n), n.kind === 'super' ? 10 : n.bossId ? 6 : 8, n.bossId && n.kind !== 'super' ? Math.PI / 6 : 0)}
              <span class="in">
                {#if n.bossId}
                  <img class="sp" class:dim={n.state === 'locked' || n.state === 'soon'} src={bossSprite(n.bossId, n.state === 'done' ? 'vaincu' : 'defi')} alt="" width={n.kind === 'super' ? 108 : 78} height={n.kind === 'super' ? 121 : 88} />
                {:else}
                  {@html glyph(glyphOf(n), n.kind === 'finale' ? 34 : 30, n.state === 'locked' || n.state === 'soon' ? '#8a7c68' : '#fffdf8')}
                {/if}
              </span>
              {#if n.state === 'done' && !n.bossId}<span class="ok">{@html glyph('coche', 14)}</span>{/if}
              {#if cur}<span class="go">{n.state === 'locked' ? t('voyage.gagneXp') : t('voyage.aToi')}</span>{/if}
            </button>

            {#if n.kind === 'arrivee' && c.open}
              <img class="deco" src={allySprite(c.stage.greeting.ally, 'parle')} alt="" width="56" height="63" style="left:calc(50% + {p.x * DX + sides(p.x) * 96}px);top:{p.y - 8}px" />
            {/if}
            {#if cur}
              <span class="barza" style="left:calc(50% + {p.x * DX + sides(p.x) * 100}px);top:{p.y - 6}px"><Cigogne humeur={n.state === 'locked' ? 'encourage' : 'contente'} taille={70} /></span>
            {/if}

            {#if openKey === n.key}
              {@const who = ALLIES.get(c.stage.greeting.ally)}
              <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
              <div class="popw" style="top:{p.y + p.r + 18}px;--ax:calc(50% + {p.x * DX}px)" onclick={(e) => e.stopPropagation()}>
                <div class="pop">
                  <b class="pt">{n.title}</b><span class="ps">{n.sub}</span>
                  {#if n.kind === 'arrivee' && who}
                    <span class="say"><img src={allySprite(who.id, 'parle')} alt="" width="40" height="45" /><span><span lang={BOOT_TARGET_LANG} class="ro">« {c.stage.greeting.ro} »</span><span class="fr">{gloss(c.stage.greeting)}</span></span></span>
                  {:else if n.kind === 'super' && n.state !== 'locked'}
                    <span class="say"><img src={bossSprite(c.city.superBoss.id)} alt="" width="40" height="45" /><span><span lang={BOOT_TARGET_LANG} class="ro">« {c.city.superBoss.lines.defi.ro} »</span><span class="fr">{gloss(c.city.superBoss.lines.defi)}</span></span></span>
                  {:else if n.kind === 'finale' && n.state === 'open'}
                    <span class="say"><Cigogne humeur="fiere" taille={40} /><span><span lang={BOOT_TARGET_LANG} class="ro">« {QUETE.story.finale.ro} »</span><span class="fr">{gloss(QUETE.story.finale)}</span></span></span>
                  {/if}
                  {#if n.kind === 'super'}<span class="ps">{t('voyage.aGagner', { souvenir: tx(c.city.souvenir.title).toLowerCase(), suite: model.cities[c.index + 1] ? t('voyage.etLaRoute', { ville: model.cities[c.index + 1].stage.name }) : '' })}</span>{/if}
                  <span class="acts">
                    {#if n.kind === 'arrivee' && who}
                      <button class="btn secondary" onclick={() => speakAlly(who.id, c.stage.greeting.ro)}><SonIcone size={16} /> {t('voyage.ecouter')}</button>
                      <a class="btn secondary" href="#/{n.route}">{t('voyage.etape')}</a>
                    {:else if n.state === 'open' && n.route}
                      <a class="btn braise" href="#/{n.route}" data-fx={n.kind === 'coffre' ? 'recompense' : undefined}>{n.kind === 'coffre' ? t('voyage.ouvrirCoffre') : n.kind === 'super' ? t('voyage.defier') : t('voyage.combattre')}</a>
                    {:else if n.state === 'done' && n.route && n.bossId}
                      <a class="btn secondary" href="#/{n.route}">{n.kind === 'super' ? t('voyage.revanche') : t('voyage.rejouer')}</a>
                    {:else if n.state === 'done' && n.kind === 'coffre'}
                      <button class="btn" disabled>{t('voyage.dejaOuvert')}</button>
                    {:else if n.state === 'soon'}
                      <button class="btn" disabled>{t('voyage.bientotBouton')}</button>
                    {:else if n.state === 'locked' && cur && n.thr}
                      <span class="need">{t('voyage.encore', { n: fmt(xpMissing(n, xp)) })}</span>
                      <a class="btn braise" href="#/accueil/jour">{t('voyage.sessionDuJour')}</a>
                    {:else if n.state === 'locked'}
                      <button class="btn" disabled>{!c.open ? t('voyage.villeFermee') : n.kind === 'finale' ? t('voyage.apres', { boss: c.city.superBoss.name }) : n.thr ? t('voyage.desXp', { xp: fmt(n.thr) }) : t('voyage.alArrivee')}</button>
                    {/if}
                  </span>
                </div>
              </div>
            {/if}
          {/each}
        </div>

        {#if model.cities[c.index + 1]}
          {@const won = model.cities[c.index + 1].open}
          <div class="gate" class:won><span class="ln"></span><span>{won ? t('voyage.souvenirTrouve', { souvenir: tx(c.city.souvenir.title).toLowerCase() }) : t('voyage.ensuite', { ville: model.cities[c.index + 1].stage.name })}</span><span class="ln"></span></div>
        {/if}
      </div>
    {/each}

    <button class="fab" class:show={!!fab} class:up={fab === 'up'} aria-label={t('voyage.revenirAria')} tabindex={fab ? 0 : -1} onclick={() => toCur(true)}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>
    </button>
  {/if}
</section>

<style>
  .route { display: flex; flex-direction: column; gap: 10px; }
  .chips { display: flex; gap: 8px; flex-wrap: wrap; }
  .chip { display: inline-flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 700; padding: 6px 12px; border-radius: 999px; background: var(--surface-2); }
  .chip.sv { color: var(--ocre); }
  .city { padding-top: 6px; }
  .band { position: sticky; top: calc(env(safe-area-inset-top) + 8px); z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 10px;
    background: var(--c); color: #fff; border-radius: 18px; padding: 12px 14px 12px 16px; overflow: hidden; }
  .band::after { content: ''; position: absolute; right: 0; top: 0; border-style: solid; border-color: transparent; border-width: 0 18px 18px 0; border-right-color: var(--bg); }
  .bt { display: flex; flex-direction: column; line-height: 1.15; min-width: 0; }
  .et { font-size: 12.5px; font-weight: 600; opacity: .92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bt b { font-family: var(--font-title); font-size: 26px; font-weight: 700; }
  .pill { min-height: 44px; padding: 0 16px; font-size: 14px; flex: none; color: #fff; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.7); text-decoration: none; }
  .bl { display: flex; gap: 6px; align-items: center; font-size: 12px; font-weight: 600; line-height: 1.25; text-align: right; }
  .lk .band { background: var(--surface-2); color: var(--text-2); }
  .path { position: relative; }
  .thread { position: absolute; left: 50%; width: 390px; margin-left: -195px; top: 0; overflow: visible; pointer-events: none; }
  .thread path { fill: none; stroke: var(--line); stroke-width: 5; stroke-dasharray: 2 10; stroke-linecap: round; }
  .thread path.on { stroke: var(--c); stroke-dasharray: 10 7; stroke-width: 4; }
  .nd { position: absolute; transform: translate(-50%, -50%); width: calc(var(--r) * 2 + 16px); height: calc(var(--r) * 2 + 16px); border: 0; padding: 0; background: none; z-index: 3; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: scale .12s; }
  .nd:active { scale: .92; }
  .nd :global(svg) { display: block; }
  .nd > :global(svg) { position: absolute; inset: 0; }
  .in { position: absolute; inset: 0; display: grid; place-items: center; padding-bottom: 6px; }
  .sp { position: absolute; left: 50%; bottom: 20%; transform: translateX(-50%); pointer-events: none; }
  .dim { filter: grayscale(1); opacity: .5; }
  .ok { position: absolute; right: 6px; bottom: 8px; width: 24px; height: 24px; border-radius: 50%; background: #58b83f; display: grid; place-items: center; border: 2px solid var(--bg); }
  .nd.cur::before { content: ''; position: absolute; inset: -4px; border-radius: 50%; border: 3px dashed var(--c); animation: spin 12s linear infinite; }
  .nd.sup.cur::before { border-color: #b23827; }
  .go { position: absolute; left: 50%; bottom: calc(100% + 4px); transform: translateX(-50%); white-space: nowrap; background: var(--surface); color: var(--accent); border: 2px solid var(--line);
    font-weight: 700; font-size: 14px; padding: 6px 12px; border-radius: 12px; animation: bob 1.6s ease-in-out infinite; z-index: 4; }
  .go::after { content: ''; position: absolute; left: 50%; top: 100%; margin-left: -6px; border: 6px solid transparent; border-top-color: var(--line); }
  .nd:has(.sp) .go { bottom: calc(100% + 26px); }
  .nd.sup .go { bottom: calc(100% + 40px); }
  .deco, .barza { position: absolute; transform: translate(-50%, -50%); z-index: 2; pointer-events: none; }
  .barza :global(svg), .barza :global(img) { animation: hop 2.4s ease-in-out infinite; transform-origin: 50% 100%; }
  .popw { position: absolute; left: 0; right: 0; z-index: 8; }
  .popw::before { content: ''; position: absolute; top: -9px; left: calc(var(--ax) - 9px); border: 9px solid transparent; border-top: 0; border-bottom-color: var(--surface); }
  .pop { background: var(--surface); border: 1.5px solid var(--card-line, var(--line)); border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 6px; box-shadow: 0 12px 30px rgba(60, 30, 10, .16); text-align: left; animation: fadeup .25s ease-out; }
  .pt { font-size: 17px; font-weight: 700; line-height: 1.2; }
  .ps { font-size: 13px; color: var(--text-2); }
  .say { display: flex; gap: 10px; align-items: center; background: var(--surface-2); border-radius: 12px; padding: 8px 10px; }
  .say > span { display: flex; flex-direction: column; min-width: 0; }
  .ro { font-size: 14px; font-weight: 700; } .fr { font-size: 12.5px; color: var(--text-2); }
  .acts { display: flex; gap: 8px; margin-top: 6px; align-items: center; flex-wrap: wrap; }
  .acts .btn { flex: 1; min-height: 48px; font-size: 16px; text-decoration: none; }
  .need { width: 100%; font-size: 13px; font-weight: 700; color: var(--accent); }
  .gate { display: flex; align-items: center; gap: 10px; margin: 0 8px 6px; color: var(--text-2); font-size: 13px; font-weight: 600; text-align: center; }
  .gate.won { color: var(--ocre); }
  .gate .ln { flex: 1; border-top: 2px dashed var(--line); }
  .fab { position: fixed; right: 16px; bottom: calc(var(--tabbar-h) + 18px + env(safe-area-inset-bottom)); z-index: 30; width: 56px; height: 56px; border-radius: 50%; background: var(--surface);
    border: 2px solid var(--line); color: var(--accent-btn); display: grid; place-items: center; box-shadow: 0 8px 20px rgba(60, 30, 10, .2); opacity: 0; transform: scale(.6); pointer-events: none; transition: opacity .2s, transform .2s; cursor: pointer; }
  .fab.show { opacity: 1; transform: none; pointer-events: auto; }
  .fab.up svg { transform: rotate(180deg); }
  @keyframes spin { to { transform: rotate(1turn); } }
  @keyframes bob { 50% { transform: translate(-50%, -5px); } }
  @keyframes hop { 0%, 70%, 100% { transform: none; } 78% { transform: translateY(-8px) rotate(-3deg); } 86% { transform: none; } }
  @keyframes fadeup { from { opacity: 0; transform: translateY(6px); } }
  :global(.reduce-motion) .route *, :global(.reduce-motion) .route *::before { animation: none !important; }
  @media (prefers-reduced-motion: reduce) { .route *, .route *::before { animation: none !important; } }
</style>
