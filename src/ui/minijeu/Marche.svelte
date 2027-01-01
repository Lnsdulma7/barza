<script lang="ts">
  import Cible from '../Cible.svelte'
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { sansTraduction } from '../../engine/phrases-langue'
  import { vulpitaDit } from '../../engine/vulpita-phrases'
  import SonIcone from '../SonIcone.svelte'
  // J4 · Marché et J5 · correction (lot 14) : Vulpita tient le stand, 8 clients ; le prix est dit et écrit
  // en toutes lettres, jamais en chiffres ; on rend la monnaie en 1, 2, 5, 10, 20, 50 lei. 6 justes pour gagner.
  import { onMount } from 'svelte'
  import { seededRng } from '../../engine/quiz'
  import { buildMarche, change, COINS, confusable, MARCHE_CLIENTS, MARCHE_GOAL, marcheHint, marcheWon, nombreALire, nombreEnLettres, prixEnLettres, sommeEnChiffres, type Client } from '../../engine/minijeu'
  import { answerFeedback } from '../sfx'
  import { canSpeak, speakTarget, stopSpeech } from '../speech'
  import { verdictTitle, type Title } from '../../engine/praise'
  import { jeuIcon, vulpita, type Humeur, type Retenir } from './assets'
  import type { Palier } from '../../engine/palier'
  import TableauNombres from './TableauNombres.svelte'
  import ComboFete from '../xp/ComboFete.svelte'
  import { isComboMilestone } from '../../engine/praise'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let { palier = 2, onend, onquit }: {
    palier?: Palier
    onend: (r: { won: boolean; parfait?: boolean; sub: string; retenir: Retenir[] }) => void
    onquit: () => void
  } = $props()

  const clients: Client[] = buildMarche(seededRng(Date.now()), MARCHE_CLIENTS, palier)
  let i = $state(0)
  let right = $state(0)
  let sel = $state<Record<number, number>>({})
  let verdict = $state<'juste' | 'faux' | undefined>()
  const misses: Client[] = []
  // v0.16.3 : corrections variées (praise.ts, plus de « Juste » figé), Vulpita réagit à chaque réponse,
  // tableau des nombres ouvrable sans quitter le client.
  let title = $state<Title | undefined>()
  let combo = 0
  let fire = $state<{ n: number; id: number } | null>(null)
  let tableau = $state(false)
  let mood = $state<Humeur>('contente')
  let reaction = $state<{ ro: string; fr: string; id: number } | undefined>()
  const BRAVO = ['bravo1', 'bravo2', 'bravo3', 'bravo4'] as const
  const OUPS = ['oups1', 'oups2', 'oups3'] as const
  /** Une réaction au hasard : la phrase de Vulpita et sa traduction (vide si l'interface est dans la même langue). */
  const reagir = (ids: typeof BRAVO | typeof OUPS): [string, string] => {
    const id = ids[Math.floor(Math.random() * ids.length)]
    return [vulpitaDit(id), sansTraduction() ? '' : t(`marcheJeu.${id}`)]
  }

  let c = $derived(clients[i])
  let total = $derived(COINS.reduce((s, v) => s + v * (sel[v] ?? 0), 0))
  let picked = $derived(COINS.filter((v) => sel[v]).flatMap((v) => Array(sel[v]).fill(v) as number[]))

  const listen = () => canSpeak() && speakTarget(c.line)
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
    const [ro, fr] = reagir(verdict === 'juste' ? BRAVO : OUPS)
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
      return { ro: nombreEnLettres(m.price), note: o === undefined ? `${m.price}` : t('marcheJeu.confondre', { prix: m.price, ro: nombreALire(o), n: o }) }
    })
    const de = clients.find((x) => x.price >= 20 && x.price % 10 !== 0)
    if (getTargetLang() === 'ro' && de && retenir.length < 3) retenir.push({ ro: prixEnLettres(de.price), note: t('marcheJeu.deRegle') })
    onend({ won, parfait: won && right === MARCHE_CLIENTS, sub: `${t('marcheJeu.justesSur', { n: right, total: MARCHE_CLIENTS })}${won ? '' : ` · ${t('marcheJeu.ilEnFallait', { n: MARCHE_GOAL })}`}`, retenir })
  }

  const kind = (v: number) => (v < 10 ? 'piece' : 'billet') as 'piece' | 'billet'
  const unit = sommeEnChiffres
  /** Sur les pièces, le nombre seul : « 50 doblones » ne tient pas dans le bouton (le mot reste lu à voix haute et dans le total). */
  const pieceCourte = (v: number) => (getTargetLang() === 'ro' ? unit(v) : String(v))
</script>

<section class="marche gf">
  <div class="bar">
    <div class="track" role="progressbar" aria-label={t('marcheJeu.clientAria', { n: i + 1, total: MARCHE_CLIENTS })}><div class="fill" style:width="{((i + (verdict ? 1 : 0)) / MARCHE_CLIENTS) * 100}%"></div></div>
    <span class="muted s13 b">{i + 1}/{MARCHE_CLIENTS}</span>
    <button class="close" aria-label={t('marcheJeu.quitter')} onclick={() => { stopSpeech(); onquit() }}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="meta muted s13"><span>{t('marcheJeu.kicker')}</span><span>{t('marcheJeu.justes')} <b class="oc">{right}</b> · {t('marcheJeu.ilEnFaut', { n: MARCHE_GOAL })}</span></div>

  <div class="stand">
    {#key reaction?.id ?? -1}
      <img class="fox" class:hop={verdict === 'juste'} class:sad={verdict === 'faux'} src={vulpita(mood)} alt={t('marcheJeu.vulpitaAlt')} width="78" height="85" />
    {/key}
    <div class="bubble">
      <span class="who">{t('marcheJeu.vulpitaAlt')}</span>
      <span lang={getTargetLang()} class="line"><Cible text={c.line} /></span>
      {#if canSpeak()}<button class="listen" onclick={listen}><SonIcone size={18} /> {t('marcheJeu.ecouter')}</button>{/if}
    </div>
  </div>

  {#if reaction}
    {#key reaction.id}
      <div class="react" class:bad={verdict === 'faux'} role="status"><span lang={getTargetLang()} class="b"><Cible text={reaction.ro} part="texte" /></span> <span class="muted s13">{reaction.fr}</span></div>
    {/key}
  {/if}

  <div class="card rend">
    <span class="r-l"><span class="label">{t('marcheJeu.tuRends')}</span><b class="sum">{total} <span class="mon">{unit(total).replace(/^\d+ /, '')}</span></b></span>
    <span class="picked">{#each picked.slice(0, 8) as v, k (k)}<img class="px" src={jeuIcon(kind(v))} alt="" width="22" height="22" />{/each}</span>
  </div>

  {#if verdict === 'faux'}
    <div class="grow"></div>
    <div class="feedback faux" role="status">
      <span class="v-title" lang={title?.lang}>{title?.text} · {t('marcheJeu.ilFallait', { unite: unit(change(c)) })}</span>
      <span lang={getTargetLang()} class="s14">{c.paid} − {c.price} = <b><Cible text={prixEnLettres(change(c))} /></b></span>
      {#if marcheHint(c)}<span class="muted s13">{marcheHint(c)}</span>{/if}
      <button class="tab-link" onclick={() => (tableau = true)}>{t('marcheJeu.revoir')}</button>
      <button class="btn block" onclick={next}>{i + 1 >= MARCHE_CLIENTS ? t('marcheJeu.resultat') : t('marcheJeu.suivant')}</button>
    </div>
  {:else if verdict === 'juste'}
    <div class="grow"></div>
    <div class="feedback" class:excellent={title?.tone === 'excellent'} role="status" use:eclatVerdict={eclatPourTon(title?.tone ?? 'juste')}>
      <span class="v-title"><span lang={title?.lang}>{title?.text}</span> {unit(change(c))}</span>
      <span lang={getTargetLang()} class="s14"><Cible text={prixEnLettres(change(c))} /></span>
      <button class="btn block" onclick={next}>{i + 1 >= MARCHE_CLIENTS ? t('marcheJeu.resultat') : t('marcheJeu.suivant')}</button>
    </div>
  {:else}
    <span class="muted s12">{t('marcheJeu.jamaisChiffres')} <button class="tab-link inline" onclick={() => (tableau = true)}>{t('marcheJeu.tableau')}</button></span>
    <div class="coins">
      {#each COINS as v (v)}
        <button class="coin" class:on={sel[v]} onclick={() => add(v)} aria-label={t('marcheJeu.ajouter', { unite: unit(v) })}>
          {#if sel[v]}<span class="badge">×{sel[v]}</span>{/if}
          <img class="px" src={jeuIcon(kind(v))} alt="" width="30" height="30" />{pieceCourte(v)}
        </button>
      {/each}
    </div>
    <div class="grow"></div>
    <div class="actions">
      <button class="btn secondary clear" onclick={() => (sel = {})} disabled={total === 0}>{t('marcheJeu.effacer')}</button>
      <button class="btn go" onclick={give} disabled={total === 0}>{t('marcheJeu.rendre')}</button>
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
  .listen { align-self: flex-start; min-height: 34px; padding: 0 12px; border-radius: 999px; background: var(--surface); border: 0; color: var(--text); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
  .rend { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; }
  .r-l { display: flex; flex-direction: column; gap: 2px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .sum { font-family: var(--font-title); font-size: 26px;  white-space: nowrap; }
  .mon { font-size: .6em; }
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
  .tab-link { align-self: flex-start; background: none; border: 0; padding: 6px 0 0; min-height: 36px; color: var(--text); font: inherit; font-size: 14px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .tab-link.inline { padding: 0; min-height: 0; font-size: 12px; }
  .react { align-self: flex-start; margin-left: 84px; margin-top: -6px; background: color-mix(in srgb, var(--juste) 18%, var(--surface-2)); border-radius: 4px 12px 12px 12px; padding: 6px 12px; animation: say .3s cubic-bezier(.2, 1.6, .4, 1); }
  .react.bad { background: color-mix(in srgb, var(--accent) 14%, var(--surface-2)); }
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
