<script lang="ts">
  // J4 · Marché et J5 · correction (lot 14) : Vulpița tient le stand, 8 clients ; le prix est dit et écrit
  // en toutes lettres, jamais en chiffres ; on rend la monnaie en 1, 2, 5, 10, 20, 50 lei. 6 justes pour gagner.
  import { onMount } from 'svelte'
  import { seededRng } from '../../engine/quiz'
  import { buildMarche, change, COINS, confusable, leiRo, MARCHE_CLIENTS, MARCHE_GOAL, marcheHint, marcheWon, numberRo, type Client } from '../../engine/minijeu'
  import { answerFeedback } from '../sfx'
  import { canSpeak, speakRo, stopSpeech } from '../speech'
  import { verdictTitle, type Title } from '../../engine/praise'
  import { jeuIcon, vulpita, type Humeur, type Retenir } from './assets'
  import TableauNombres from './TableauNombres.svelte'
  import ComboFete from '../xp/ComboFete.svelte'
  import { isComboMilestone } from '../../engine/praise'

  let { onend, onquit }: {
    onend: (r: { won: boolean; sub: string; retenir: Retenir[] }) => void
    onquit: () => void
  } = $props()

  const clients: Client[] = buildMarche(seededRng(Date.now()))
  let i = $state(0)
  let right = $state(0)
  let sel = $state<Record<number, number>>({})
  let verdict = $state<'juste' | 'faux' | undefined>()
  const misses: Client[] = []
  // v0.16.3 : corrections variées (praise.ts, plus de « Juste » figé), Vulpița réagit à chaque réponse,
  // tableau des nombres ouvrable sans quitter le client.
  let title = $state<Title | undefined>()
  let combo = 0
  let fire = $state<{ n: number; id: number } | null>(null)
  let tableau = $state(false)
  let mood = $state<Humeur>('contente')
  let reaction = $state<{ ro: string; fr: string; id: number } | undefined>()
  const BRAVO: [string, string][] = [['Exact, mulțumesc!', 'Exact, merci !'], ['Bravo!', 'Bravo !'], ['Perfect, așa e!', 'Parfait, c’est ça !'], ['Ai socotit bine!', 'Tu as bien compté !']]
  const OUPS: [string, string][] = [['Hm, nu chiar…', 'Hum, pas tout à fait…'], ['Mai socotește o dată!', 'Recompte encore une fois !'], ['Hai că poți!', 'Allez, tu peux le faire !']]
  const pickLine = (l: [string, string][]) => l[Math.floor(Math.random() * l.length)]

  let c = $derived(clients[i])
  let total = $derived(COINS.reduce((s, v) => s + v * (sel[v] ?? 0), 0))
  let picked = $derived(COINS.filter((v) => sel[v]).flatMap((v) => Array(sel[v]).fill(v) as number[]))

  const listen = () => canSpeak() && speakRo(c.line)
  onMount(() => { listen() })

  function add(v: number) {
    if (verdict) return
    sel[v] = (sel[v] ?? 0) + 1
  }

  function give() {
    if (verdict || total === 0) return
    stopSpeech()
    if (total === change(c)) {
      right += 1
      verdict = 'juste'
    } else {
      misses.push(c)
      verdict = 'faux'
    }
    combo = verdict === 'juste' ? combo + 1 : 0
    title = verdictTitle(verdict, combo)
    const [ro, fr] = pickLine(verdict === 'juste' ? BRAVO : OUPS)
    reaction = { ro, fr, id: i }
    mood = verdict === 'juste' ? (combo >= 3 ? 'fiere' : 'contente') : 'decue'
    if (isComboMilestone(combo)) fire = { n: combo, id: i }
    answerFeedback(verdict, title.tone)
  }

  function next() {
    if (i + 1 >= MARCHE_CLIENTS) return finish()
    i += 1
    sel = {}
    verdict = undefined
    reaction = undefined
    mood = 'contente'
    listen()
  }

  function finish() {
    stopSpeech()
    const won = marcheWon(right)
    const retenir: Retenir[] = misses.slice(0, 2).map((m) => {
      const o = confusable(m.price)
      return { ro: numberRo(m.price), note: o === undefined ? `${m.price}` : `${m.price}, à ne pas confondre avec ${numberRo(o)} (${o})` }
    })
    const de = clients.find((x) => x.price >= 20 && x.price % 10 !== 0)
    if (de && retenir.length < 3) retenir.push({ ro: leiRo(de.price), note: '« de » à partir de 20' })
    onend({ won, sub: `${right} juste${right > 1 ? 's' : ''} sur ${MARCHE_CLIENTS}${won ? '' : ` · il en fallait ${MARCHE_GOAL}`}`, retenir })
  }

  const kind = (v: number) => (v < 10 ? 'piece' : 'billet') as 'piece' | 'billet'
  const unit = (v: number) => (v === 1 ? '1 leu' : `${v} lei`)
</script>

<section class="marche">
  <div class="bar">
    <div class="track" role="progressbar" aria-label="Client {i + 1} sur {MARCHE_CLIENTS}"><div class="fill" style:width="{((i + (verdict ? 1 : 0)) / MARCHE_CLIENTS) * 100}%"></div></div>
    <span class="muted s13 b">{i + 1}/{MARCHE_CLIENTS}</span>
    <button class="close" aria-label="Quitter" onclick={() => { stopSpeech(); onquit() }}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="meta muted s13"><span>Jeu du jour · Marché</span><span>Justes <b class="oc">{right}</b> · il en faut {MARCHE_GOAL}</span></div>

  <div class="stand">
    {#key reaction?.id ?? -1}
      <img class="px fox" class:hop={verdict === 'juste'} class:sad={verdict === 'faux'} src={vulpita(mood)} alt="Vulpița, au stand" width="78" height="84" />
    {/key}
    <div class="bubble">
      <span class="who">Vulpița, au stand</span>
      <span lang="ro" class="line">{c.line}</span>
      {#if canSpeak()}<button class="listen" onclick={listen}>▶ Écouter</button>{/if}
    </div>
  </div>

  {#if reaction}
    {#key reaction.id}
      <div class="react" class:bad={verdict === 'faux'} role="status"><span lang="ro" class="b">{reaction.ro}</span> <span class="muted s13">{reaction.fr}</span></div>
    {/key}
  {/if}

  <div class="card rend">
    <span class="r-l"><span class="label">Tu rends</span><b class="sum">{unit(total)}</b></span>
    <span class="picked">{#each picked.slice(0, 8) as v, k (k)}<img class="px" src={jeuIcon(kind(v))} alt="" width="22" height="22" />{/each}</span>
  </div>

  {#if verdict === 'faux'}
    <div class="grow"></div>
    <div class="corr bad" role="status">
      <b lang={title?.lang}>{title?.text} · il fallait rendre {unit(change(c))}</b>
      <span lang="ro" class="s14">{c.paid} − {c.price} = <b>{leiRo(change(c))}</b></span>
      {#if marcheHint(c)}<span class="muted s13">{marcheHint(c)}</span>{/if}
      <button class="tab-link" onclick={() => (tableau = true)}>Revoir les nombres (tableau)</button>
    </div>
    <button class="btn block" onclick={next}>{i + 1 >= MARCHE_CLIENTS ? 'Voir le résultat' : 'Client suivant'}</button>
  {:else if verdict === 'juste'}
    <div class="grow"></div>
    <div class="corr good" class:exc={title?.tone === 'excellent'} role="status">
      <b><span lang={title?.lang}>{title?.text}</span> {unit(change(c))}</b>
      <span lang="ro" class="s14">{leiRo(change(c))}</span>
    </div>
    <button class="btn block" onclick={next}>{i + 1 >= MARCHE_CLIENTS ? 'Voir le résultat' : 'Client suivant'}</button>
  {:else}
    <span class="muted s12">Le prix n’est jamais écrit en chiffres : écoute ou lis, puis rends la monnaie. <button class="tab-link inline" onclick={() => (tableau = true)}>Tableau des nombres</button></span>
    <div class="coins">
      {#each COINS as v (v)}
        <button class="coin" class:on={sel[v]} onclick={() => add(v)} aria-label="Ajouter {unit(v)}">
          {#if sel[v]}<span class="badge">×{sel[v]}</span>{/if}
          <img class="px" src={jeuIcon(kind(v))} alt="" width="30" height="30" />{unit(v)}
        </button>
      {/each}
    </div>
    <div class="grow"></div>
    <div class="actions">
      <button class="btn secondary clear" onclick={() => (sel = {})} disabled={total === 0}>Effacer</button>
      <button class="btn go" onclick={give} disabled={total === 0}>Rendre</button>
    </div>
  {/if}
</section>

<ComboFete {fire} />
{#if tableau}<TableauNombres onclose={() => (tableau = false)} />{/if}

<style>
  .marche { display: flex; flex-direction: column; gap: 10px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .bar { display: flex; align-items: center; gap: 14px; }
  .track { flex: 1; height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .fill { height: 100%; background: var(--ocre); transition: width .3s; }
  .close { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .meta { display: flex; justify-content: space-between; }
  .oc { color: var(--ocre); }
  .b { font-weight: 600; }
  .stand { display: flex; gap: 10px; align-items: flex-end; }
  .bubble { flex: 1; background: var(--surface-2); border-radius: var(--radius-s); padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
  .who { font-size: 12px; color: var(--ocre); font-weight: 600; }
  .line { font-size: 16px; font-weight: 700; }
  .listen { align-self: flex-start; min-height: 34px; padding: 0 12px; border-radius: 999px; background: var(--surface); border: 1px solid var(--line); color: var(--text); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
  .rend { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; }
  .r-l { display: flex; flex-direction: column; gap: 2px; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .sum { font-family: var(--font-title); font-size: 26px; }
  .picked { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 2px; max-width: 55%; }
  .coins { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .coin { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; min-height: 64px; padding: 6px 4px; background: var(--surface); border: 1.5px solid var(--line); border-radius: var(--radius-s); color: var(--text); font: inherit; font-weight: 700; font-size: 14px; cursor: pointer; }
  .coin.on { border-color: var(--ocre); }
  .badge { position: absolute; top: -8px; right: -6px; background: var(--ocre); color: #1c140c; border-radius: 999px; font-size: 11px; font-weight: 700; padding: 1px 6px; }
  .grow { flex: 1; }
  .actions { display: flex; gap: 10px; }
  .clear { flex: 0 0 120px; min-height: 60px; }
  .go { flex: 1; min-height: 60px; }
  .btn:disabled { opacity: .5; }
  .corr { background: var(--surface); border-left: 3px solid var(--accent); border-radius: 8px; padding: 10px 14px; display: flex; flex-direction: column; gap: 4px; }
  .corr.good { border-left-color: var(--juste); }
  .corr.good b { color: var(--juste); }
  .corr.exc { border-left-color: var(--excellent); }
  .corr.exc b { color: var(--excellent); }
  .tab-link { align-self: flex-start; background: none; border: 0; padding: 6px 0 0; min-height: 36px; color: var(--ocre); font: inherit; font-size: 14px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .tab-link.inline { padding: 0; min-height: 0; font-size: 12px; }
  .react { align-self: flex-start; margin-left: 84px; margin-top: -6px; background: color-mix(in srgb, var(--juste) 18%, var(--surface-2)); border: 1px solid color-mix(in srgb, var(--juste) 50%, var(--line)); border-radius: 4px 12px 12px 12px; padding: 6px 12px; animation: say .3s cubic-bezier(.2, 1.6, .4, 1); }
  .react.bad { background: color-mix(in srgb, var(--accent) 14%, var(--surface-2)); border-color: color-mix(in srgb, var(--accent) 45%, var(--line)); }
  .react .b { font-weight: 700; font-size: 15px; }
  .fox.hop { animation: hop .6s cubic-bezier(.3, 1.6, .5, 1); }
  .fox.sad { animation: shake .45s; }
  @keyframes hop { 0% { transform: translateY(0); } 35% { transform: translateY(-22px) rotate(-6deg); } 60% { transform: translateY(0) scaleY(.92); } 80% { transform: translateY(-6px); } 100% { transform: none; } }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-5px) rotate(-3deg); } 60% { transform: translateX(5px) rotate(3deg); } }
  @keyframes say { from { transform: scale(.6); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .fox.hop, .fox.sad, .react { animation: none; } }
  :global(.reduce-motion) .fox, :global(.reduce-motion) .react { animation: none !important; }
  .px { image-rendering: pixelated; }
  .muted { color: var(--text-2); } .s14 { font-size: 14px; } .s13 { font-size: 13px; } .s12 { font-size: 12px; }
</style>
