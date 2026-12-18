<script lang="ts">
  // Jeu du jour (v0.13.1, lot 14 VALIDÉ le 2026-12-11) : consigne (J1), partie (J2 / J4-J5), fin (J3 / J6).
  // Vendange et Marché alternent un jour sur deux. Victoire = +1 cœur une fois par jour, même au-delà de 5.
  // Rejouable sans limite ; jamais de cœur perdu ; ni XP ni lei.
  import { loadReviewContext } from '../../db/review-data'
  import { winMinigame } from '../../db/hearts-data'
  import { gameOfDay, MARCHE_CLIENTS, MARCHE_GOAL, ruleOfDay, VENDANGE_GOAL, VENDANGE_MAX_ERRORS, type MiniGame } from '../../engine/minijeu'
  import { dayKey } from '../../engine/xp'
  import type { CardItem } from '../../engine/packs'
  import { go } from '../router.svelte'
  import { feedback } from '../sfx'
  import { objetIcon } from '../coeurs/store'
  import { jeuIcon, vulpita, type Retenir } from './assets'
  import VulpScene from './VulpScene.svelte'
  import { heartsLive } from '../coeurs/store'
  import { minigameAvailable } from '../../engine/hearts'
  import Vendange from './Vendange.svelte'
  import Marche from './Marche.svelte'
  import Fin from './Fin.svelte'
  import TableauNombres from './TableauNombres.svelte'
  import { onMount, untrack } from 'svelte'
  import { useMiniMusic } from '../miniMusic'
  import { speakRo } from '../speech'
  import { getPalier, winPalier } from '../../db/palier-data'
  import { palierLabel, PALIER_MAX, type Palier } from '../../engine/palier'

  let { force }: { force?: string } = $props()
  useMiniMusic('hora')

  const today = dayKey(new Date())
  // Écran recréé à chaque changement d'adresse ({#key}) : le jeu est fixé à l'ouverture.
  const game: MiniGame = untrack(() => (force === 'vendange' || force === 'marche' ? force : gameOfDay(today)))
  const rule = ruleOfDay(today)
  const other = game === 'vendange' ? 'Demain : le Marché, avec les prix en lei.' : 'Demain : la Vendange, avec les noms.'

  let phase = $state<'consigne' | 'jeu' | 'fin'>('consigne')
  let round = $state(0)
  let items = $state<Map<string, CardItem>>()
  let result = $state<{ won: boolean; gained: boolean; sub: string; retenir: Retenir[] }>()

  // Palier de difficulté (choix de Léo, 2026-12-18) : 4 paliers, on monte après 2 victoires, jamais de descente.
  let palier = $state<Palier>(2)
  let nextWins = $state(2)
  let palierReady = $state(false)
  const loadPalier = () => getPalier(game).then((r) => { palier = r.palier; nextWins = r.next; palierReady = true })
  void loadPalier()

  loadReviewContext().then((c) => (items = c.items))

  function start() {
    round += 1
    phase = 'jeu'
  }

  async function end(r: { won: boolean; sub: string; retenir: Retenir[] }) {
    let gained = false
    let sub = r.sub
    if (r.won) {
      gained = (await winMinigame()).gained
      const p = await winPalier(game)
      if (p.after > p.before) sub += ` · ★ ${palierLabel(p.after)} débloqué !`
    }
    await loadPalier()
    feedback(r.won ? 'victoire' : 'fin')
    result = { ...r, gained, sub }
    phase = 'fin'
  }

  const quit = () => go('accueil')

  // v0.16.3 : Vulpița accueille avec son petit cri et un bond de joie (on arrive ici d'un toucher, le son peut jouer).
  let hop = $state(false)
  // Jeu du jour déjà gagné : Vulpița est rentrée au terrier (choix F2 de Léo), la page est fermée jusqu'à demain.
  const hearts = heartsLive
  let fait = $derived(!!$hearts && !minigameAvailable($hearts.state, today))
  // Vulpița récite sa phrase d'accroche à l'oral, comme l'allié du jeu bonus (500 ms après l'arrivée).
  const accroche = game === 'vendange' ? rule.ro : 'Bună ziua! Ajută-mă la tarabă.'
  onMount(() => {
    hop = true
    void feedback('vulpita')
    setTimeout(() => speakRo(accroche), 500)
  })
  let tableau = $state(false)
</script>

{#if phase === 'jeu'}
  {#key round}
    {#if game === 'vendange' && items}
      <Vendange {rule} {items} {palier} onend={end} onquit={quit} />
    {:else if game === 'marche'}
      <Marche {palier} onend={end} onquit={quit} />
    {/if}
  {/key}
{:else if phase === 'fin' && result}
  <Fin won={result.won} gained={result.gained} label={game === 'vendange' ? 'Vendange' : 'Marché'} sub={result.sub} retenir={result.retenir} demain={other} onagain={start} onclose={quit} />
{:else}
  <section class="cons">
    <div class="top-bar">
      <button class="close" aria-label="Quitter" onclick={quit}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div class="scene"><VulpScene ferme={fait} /></div>
    <div class="head">
      {#if game === 'vendange'}
        <span class="label">Jeu du jour · Vendange{fait ? ' · fait' : ''}</span>
        <h1>{rule.title}</h1>
        <span lang="ro" class="muted s15">„{fait ? 'Gata pe azi! Ne vedem mâine la piață.' : rule.ro}”</span>
      {:else}
        <span class="label">Jeu du jour · Marché{fait ? ' · fait' : ''}</span>
        <h1>Rends la monnaie</h1>
        <span lang="ro" class="muted s15">„{fait ? 'Gata pe azi! Ne vedem mâine la piață.' : 'Bună ziua! Ajută-mă la tarabă.'}”</span>
      {/if}
      {#if fait}<span class="muted s13">C’est fini pour aujourd’hui ! On se voit demain au marché.</span>{/if}
    </div>
    <div class="card rules">
      <div class="r"><span class="ic stars" aria-hidden="true">{#each Array(PALIER_MAX) as _, k}<i class:on={k < palier}>★</i>{/each}</span><span><b>{palierLabel(palier)}</b>{#if nextWins > 0} · encore {nextWins} victoire{nextWins > 1 ? 's' : ''} pour monter{:else} · le plus haut !{/if}</span></div>
      {#if game === 'vendange'}
        <div class="r"><span class="ic"><img class="px" src={jeuIcon('grappe')} alt="" width="24" height="24" /></span><span>Des grappes tombent, chacune avec un mot. <b>Touche celles dont le mot est {rule.short.replace(/s$/, '')}</b> (<span lang="ro">{rule.sample}</span>), laisse tomber les autres.</span></div>
        <div class="r"><span class="ic"><b class="big">60</b></span><span>60 secondes. Les grappes tombent un peu plus vite au fil du jeu.</span></div>
        <div class="r"><span class="ic"><img class="px" src={jeuIcon('panier')} alt="" width="24" height="24" /></span><span><b>{VENDANGE_GOAL} grappes dans le panier</b> pour gagner. {VENDANGE_MAX_ERRORS} erreurs au plus : une mauvaise grappe touchée compte, une bonne qu’on laisse tomber non.</span></div>
      {:else}
        <div class="r"><span class="ic"><img class="px" src={jeuIcon('billet')} alt="" width="24" height="24" /></span><span>Vulpița annonce le prix et le billet du client, <b>en toutes lettres</b>, jamais en chiffres. Écoute ou lis.</span></div>
        <div class="r"><span class="ic"><img class="px" src={jeuIcon('piece')} alt="" width="24" height="24" /></span><span>Rends la monnaie avec des pièces et billets de 1, 2, 5, 10, 20 et 50 lei.</span></div>
        <div class="r"><span class="ic"><b class="big">{MARCHE_CLIENTS}</b></span><span><b>{MARCHE_CLIENTS} clients</b>, il en faut {MARCHE_GOAL} justes pour gagner. Pas de chrono.</span></div>
      {/if}
      <div class="r last"><span class="ic"><img class="px" src={objetIcon('coeur')} alt="" width="24" height="24" /></span><span><b>+1 cœur</b>, même au-delà de 5, une fois par jour. Tu peux rejouer autant que tu veux jusqu’à gagner.</span></div>
    </div>
    {#if game === 'marche'}
      <button class="tab-link" onclick={() => (tableau = true)}>Réviser les nombres avant de commencer (tableau)</button>
    {/if}
    <div class="grow"></div>
    {#if fait}
      <button class="btn block" disabled>✓ Fait · +1 cœur gagné</button>
      <p class="muted s13 demain">{other}</p>
    {:else}
      <button class="btn block braise" onclick={start} disabled={!palierReady || (game === 'vendange' && !items)}>Commencer</button>
    {/if}
    <button class="link" onclick={quit}>{fait ? 'Retour' : 'Plus tard'}</button>
  </section>
{/if}

{#if tableau}<TableauNombres onclose={() => (tableau = false)} />{/if}

<style>
  .stars { width: 48px; flex-wrap: wrap; align-content: center; font-size: 11px; line-height: 1; }
  .stars i { font-style: normal; color: var(--surface); }
  .stars i.on { color: var(--ocre); }
  .cons { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .top-bar { display: flex; justify-content: flex-end; }
  .close { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .scene { margin: -4px -2px 0; }
  .demain { text-align: center; margin: 0; }
  .s13 { font-size: 13px; }
  .head { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .rules { padding: 2px 14px; }
  .r { display: flex; gap: 12px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--line); font-size: 14px; line-height: 1.4; }
  .r.last { border-bottom: 0; }
  .ic { width: 36px; height: 36px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .big { font-family: var(--font-title); font-size: 15px; }
  .grow { flex: 1; }
  .px { image-rendering: pixelated; }
  .fox.hop { animation: joy 1s cubic-bezier(.3, 1.5, .5, 1); }
  @keyframes joy { 0% { transform: translateY(0) scale(1); } 20% { transform: translateY(4px) scale(1.06, .9); } 45% { transform: translateY(-34px) rotate(-8deg); } 65% { transform: translateY(0) scale(1.04, .94); } 80% { transform: translateY(-10px) rotate(4deg); } 100% { transform: none; } }
  @media (prefers-reduced-motion: reduce) { .fox.hop { animation: none; } }
  :global(.reduce-motion) .fox.hop { animation: none; }
  .tab-link { align-self: center; background: none; border: 0; min-height: 44px; color: var(--text); font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .link { min-height: 52px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .muted { color: var(--text-2); } .s15 { font-size: 15px; }
</style>
