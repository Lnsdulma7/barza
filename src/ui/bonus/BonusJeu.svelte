<script lang="ts">
  // Jeu bonus du jour (lot 19, VALIDÉ le 2026-12-12) : consigne, partie, fin. Un jeu par jour en rotation, animé par un allié.
  // Victoire = +1 cœur (une fois par jour, séparé de celui du Jeu du jour) ; rejouable ; jamais de cœur perdu ; ni XP ni lei.
  import { onMount, untrack } from 'svelte'
  import { loadReviewContext } from '../../db/review-data'
  import { winBonus } from '../../db/hearts-data'
  import { BONUS, bonusOfDay, type BonusGame } from '../../engine/bonus'
  import { dayKey } from '../../engine/xp'
  import type { CardItem } from '../../engine/packs'
  import { go } from '../router.svelte'
  import { feedback } from '../sfx'
  import { allySprite, speakAlly } from '../voyage/assets'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive, objetIcon } from '../coeurs/store'
  import type { Retenir } from '../minijeu/assets'
  import Drum from './Drum.svelte'
  import Placinte from './Placinte.svelte'
  import Cosuri from './Cosuri.svelte'
  import Hora from './Hora.svelte'
  import { useMiniMusic } from '../miniMusic'
  import { getPalier, winPalier } from '../../db/palier-data'
  import { palierLabel, PALIER_MAX, type Palier } from '../../engine/palier'

  let { force }: { force?: string } = $props()
  useMiniMusic('hora')
  const game: BonusGame = untrack(() => (force === 'drum' || force === 'placinte' || force === 'cosuri' || force === 'hora' ? force : bonusOfDay(dayKey(new Date()))))
  const info = BONUS[game]

  let phase = $state<'consigne' | 'jeu' | 'fin'>('consigne')
  let round = $state(0)
  let items = $state<CardItem[]>([])
  let seen = $state(new Set<string>())
  let result = $state<{ won: boolean; gained: boolean; sub: string; retenir: Retenir[] }>()
  let hop = $state(false)
  /** Palier de difficulté du jeu (choix de Léo, 2026-12-18) : 4 paliers, on monte après 2 victoires, jamais de descente. */
  let palier = $state<Palier>(2)
  let next = $state(2)
  let palierReady = $state(false)
  let monte = $state<Palier | undefined>(undefined)
  const loadPalier = () => getPalier(game).then((r) => { palier = r.palier; next = r.next; palierReady = true })
  let h = $derived($heartsLive)

  onMount(() => {
    hop = true
    void loadPalier()
    void feedback('vulpita')
    loadReviewContext().then((c) => { items = [...c.items.values()]; seen = new Set(c.cards.map((x) => x.itemId)) })
    setTimeout(() => speakAlly(info.host, info.ro), 500)
  })
  const start = () => { round++; phase = 'jeu' }
  const quit = () => go('accueil')
  async function end(r: { won: boolean; sub: string; retenir: Retenir[] }) {
    let gained = false
    monte = undefined
    if (r.won) {
      gained = (await winBonus()).gained
      const p = await winPalier(game)
      if (p.after > p.before) monte = p.after
    }
    await loadPalier()
    // Mini duel (v0.35) : il surgit dès que le jeu bonus a été joué jusqu'au bout aujourd'hui (gagné ou non).
    try { localStorage.setItem(`barza.bonus.joue.${dayKey(new Date())}`, '1') } catch { /* stockage indisponible */ }
    feedback(r.won ? 'victoire' : 'fin')
    result = { ...r, gained }
    phase = 'fin'
  }
</script>

{#if phase === 'jeu'}
  {#key round}
    {#if game === 'drum'}<Drum {palier} onend={end} onquit={quit} />
    {:else if game === 'placinte'}<Placinte {palier} onend={end} onquit={quit} />
    {:else if game === 'cosuri'}<Cosuri {palier} onend={end} onquit={quit} />
    {:else if items.length}<Hora {items} {seen} {palier} onend={end} onquit={quit} />{/if}
  {/key}
{:else if phase === 'fin' && result}
  <section class="fin">
    <div class="grow"></div>
    <div class="top">
      <img class="px" src={allySprite(info.host, result.won ? 'content' : 'pensif')} alt={info.title} width="110" height="118" />
      <span class="label">Bonus du jour · {info.title}</span>
      <h1>{result.won ? 'Bravo, Léo!' : 'Pas cette fois'}</h1>
      <span class="muted s14">{result.sub}</span>
      {#if monte}<span class="monte" role="status">★ {palierLabel(monte)} débloqué !</span>{/if}
      {#if result.won && h}
        <span class="gain"><CoeursLigne count={h.count} size={22} />{#if result.gained}<b>+1</b>{/if}</span>
        {#if !result.gained}<span class="muted s13">Ton cœur bonus du jour est déjà gagné : cette partie était pour le plaisir.</span>{/if}
      {/if}
    </div>
    <div class="card ret">
      <span class="label">À retenir</span>
      {#each result.retenir as r, k (k)}<span><b lang="ro">{r.ro}</b> <span class="muted">· {r.note}</span></span>{/each}
      <span class="muted s12">{result.won ? 'Un autre jeu bonus t’attend demain.' : 'Aucun cœur perdu ici. Rejoue autant que tu veux aujourd’hui.'}</span>
    </div>
    <div class="grow"></div>
    {#if result.won}
      <button class="btn block" onclick={quit}>Continuer</button><button class="link" onclick={start}>Rejouer</button>
    {:else}
      <button class="btn block" onclick={start}>Rejouer</button><button class="link" onclick={quit}>Plus tard</button>
    {/if}
  </section>
{:else}
  <section class="cons">
    <div class="top-bar"><button class="close" aria-label="Quitter" onclick={quit}>✕</button></div>
    <div class="head">
      <img class="px host" class:hop src={allySprite(info.host, hop ? 'content' : 'parle')} alt={info.title} width="110" height="118" onanimationend={() => (hop = false)} />
      <span class="label">Bonus du jour</span>
      <h1>{info.title}</h1>
      <span lang="ro" class="muted s15">„{info.ro}”</span>
      <span class="muted s13">{info.fr}</span>
    </div>
    <div class="card rules">
      <div class="r"><span class="stars" aria-hidden="true">{#each Array(PALIER_MAX) as _, k}<i class:on={k < palier}>★</i>{/each}</span><span><b>{palierLabel(palier)}</b>{#if next > 0} · encore {next} victoire{next > 1 ? 's' : ''} pour monter{:else} · le plus haut !{/if}</span></div>
      <div class="r"><span>Un jeu en plus, pour avoir fini ta journée. Il travaille <b>{info.learns}</b>.</span></div>
      <div class="r last"><span class="ic"><img class="px" src={objetIcon('coeur')} alt="" width="24" height="24" /></span><span><b>+1 cœur</b> à la première victoire du jour. Rejouable ; rien n’est jamais perdu ici.</span></div>
    </div>
    <div class="grow"></div>
    <button class="btn block shine" onclick={start} disabled={!palierReady || (game === 'hora' && !items.length)}>Commencer</button>
    <button class="link" onclick={quit}>Plus tard</button>
  </section>
{/if}

<style>
  .cons, .fin { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .top-bar { display: flex; justify-content: flex-end; }
  .close { width: 44px; height: 44px; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .head, .top { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .label { font-size: 13px; font-weight: 700; color: #B48CE6; }
  .rules, .ret { padding: 2px 14px; display: flex; flex-direction: column; }
  .ret { padding: 14px; gap: 6px; }
  .r { display: flex; gap: 12px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--line); font-size: 14px; line-height: 1.4; }
  .r.last { border-bottom: 0; }
  .ic { width: 36px; height: 36px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .stars { width: 80px; flex: none; display: flex; justify-content: center; letter-spacing: 1px; }
  .stars i { font-style: normal; color: var(--surface-2); font-size: 15px; }
  .stars i.on { color: #B48CE6; }
  .monte { font-weight: 800; color: #B48CE6; }
  .gain { display: flex; align-items: center; gap: 8px; }
  .grow { flex: 1; }
  .px { image-rendering: pixelated; }
  .host.hop { animation: joy 1s cubic-bezier(.3, 1.5, .5, 1); }
  @keyframes joy { 0% { transform: none; } 45% { transform: translateY(-30px) rotate(-6deg); } 65% { transform: translateY(0) scale(1.04, .94); } 100% { transform: none; } }
  :global(.reduce-motion) .host.hop { animation: none; }
  .shine { position: relative; overflow: hidden; --lip: #3a2752; background: #6A4A92; }
  .shine::after { content: ''; position: absolute; top: -20px; bottom: -20px; left: -40px; width: 34px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.4), transparent); transform: skewX(-22deg); animation: sweep 4s 1s 3; }
  @keyframes sweep { 0%, 70% { left: -40px; } 100% { left: 110%; } }
  :global(.reduce-motion) .shine::after { animation: none; display: none; }
  .link { min-height: 52px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .muted { color: var(--text-2); } .s12 { font-size: 12px; } .s13 { font-size: 13px; } .s14 { font-size: 14px; } .s15 { font-size: 15px; }
</style>
