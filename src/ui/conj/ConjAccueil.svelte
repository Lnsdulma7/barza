<script lang="ts">
  // C0 · Conjugaisons en « escalier » (choisi par Léo le 2026-12-19, planche « Réviser et Apprendre ») :
  // le verbe du jour en 3 marches (l'écouter, compléter son tableau, sprint), puis les autres entraînements.
  import { liveQuery } from 'dexie'
  import { loadConjContext, loadConjSettings } from '../../db/conj-data'
  import { bossProgress, BOSS_UNLOCK, duePairs, filterVerbs, slots, verbOfDay, type TenseId, type VerbSelection } from '../../engine/conj'
  import { stepsDone } from '../../engine/escalier'
  import { go } from '../router.svelte'
  import { canSpeak, speakRo } from '../speech'
  import Cigogne from '../Cigogne.svelte'
  import Escalier, { type Marche } from '../escalier/Escalier.svelte'
  import PliIco from '../escalier/PliIco.svelte'
  import { anneau, isMarked, mark } from '../escalier/jour.svelte'
  import PreparerSheet from './PreparerSheet.svelte'
  import { conjSession, MODES, type ConjMode } from './state.svelte'
  import './conj.css'

  const ctx = liveQuery(() => loadConjContext())
  let sheet = $state<Exclude<ConjMode, 'boss'> | null>(null)

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const now = new Date()
    const vdj = verbOfDay(c.verbs, now)
    return {
      vdj,
      vdjSlots: vdj ? slots(vdj, 'prezent') : [],
      due: duePairs([...c.skills.values()], now),
      boss: bossProgress(c.verbs, c.skills),
      bossVerbs: c.verbs.filter((v) => v.boss).map((v) => v.inf),
      count: c.verbs.length,
    }
  })

  function listen() {
    if (!view?.vdj) return
    mark(`vdj:${view.vdj.id}`)
    if (canSpeak()) speakRo(view.vdjSlots.map((s) => s.expected).join(', '))
    else go('apprendre', `conjugaisons/verbe/${encodeURIComponent(view.vdj.id)}`)
  }

  function table() {
    if (!view?.vdj) return
    mark(`tableau:${view.vdj.id}`)
    conjSession.current = { mode: 'tableau', title: `Tableau · ${view.vdj.inf}`, verbIds: [view.vdj.id], tenses: ['prezent'], length: 1, pairs: [{ verbId: view.vdj.id, tense: 'prezent' }] }
    go('apprendre', 'conjugaisons/session')
  }

  async function sprint() {
    const c = $ctx
    if (!c) return
    mark('sprint')
    // Mêmes réglages que le volet « Sprint » (verbes et temps choisis la dernière fois).
    const prefs = await loadConjSettings<{ selection: VerbSelection; chosen: string[]; tenses: TenseId[] }>('sprint', { selection: 'frequents', chosen: [], tenses: ['prezent', 'perfectCompus', 'imperfect'] })
    const sel = prefs.selection === 'a-revoir' ? 'frequents' : prefs.selection
    const verbs = filterVerbs(c.verbs, sel, prefs.chosen)
    conjSession.current = { mode: 'sprint', title: MODES.sprint.label, verbIds: (verbs.length ? verbs : c.verbs).map((v) => v.id), tenses: prefs.tenses.length ? prefs.tenses : ['prezent'], length: 0 }
    go('apprendre', 'conjugaisons/session')
  }

  function reviewDue() {
    if (!view?.due.length) return
    conjSession.current = { mode: 'tableau', title: 'À revoir', verbIds: [], tenses: [], length: Math.min(10, view.due.length), pairs: view.due.slice(0, 10) }
    go('apprendre', 'conjugaisons/session')
  }

  let steps = $derived.by((): Marche[] => {
    const v = view?.vdj
    if (!v) return []
    return [
      {
        title: 'Verbe du jour', sub: `${v.inf} · ${v.fr}`, doneSub: `${v.inf} · écouté`,
        done: isMarked(`vdj:${v.id}`), body: vdjBody,
        cta: canSpeak() ? 'Écouter le présent' : 'Voir le verbe', minutes: '≈ 1 min', onGo: listen,
      },
      {
        title: 'Le tableau', sub: 'Présent · les 6 personnes',
        done: isMarked(`tableau:${v.id}`), body: tableBody,
        cta: 'Compléter le tableau', minutes: '≈ 2 min', onGo: table,
      },
      {
        title: 'Sprint', sub: '60 secondes, le plus de formes possible',
        done: isMarked('sprint'), body: sprintBody,
        cta: 'Lancer le sprint', minutes: '1 min', onGo: sprint,
      },
    ]
  })

  // Anneau de l'en-tête d'Apprendre.
  $effect(() => {
    const k = stepsDone(steps.map((s) => s.done))
    anneau.k = k
    anneau.n = steps.length
    anneau.sub = steps.length && k >= steps.length ? 'Verbe du jour terminé' : 'Ton verbe du jour en 3 étapes'
    return () => { anneau.n = 0 }
  })
</script>

{#if view && !view.count}
  <div class="cj-card empty"><p class="muted">Le pack de conjugaisons s'installe…</p></div>
{:else if view}
  {#if view.vdj}
    {#key view.vdj.id}<Escalier {steps} {fini} />{/key}
  {/if}

  {#if view.due.length}
    <button class="due" onclick={reviewDue}>
      <span class="ico"><PliIco name="tableau" size={26} /></span>
      <span class="grow"><span class="t">Tableaux à revoir</span><span class="s muted">{view.due.length} tableau{view.due.length > 1 ? 'x' : ''} reviennent aujourd’hui</span></span>
      <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </button>
  {/if}

  <h2 class="sec">Autres entraînements</h2>
  <div class="chips">
    {#each Object.entries(MODES) as [id, m]}
      <button class="chip" onclick={() => (sheet = id as Exclude<ConjMode, 'boss'>)}>{m.label}</button>
    {/each}
    <a class="chip" href="#/apprendre/conjugaisons/verbes">Tous les verbes</a>
    <a class="chip" href="#/apprendre/conjugaisons/temps/prezent">Temps et modes</a>
  </div>

  <a class="boss" href="#/apprendre/conjugaisons/boss">
    <span class="ico"><PliIco name="boss" size={26} /></span>
    <span class="grow">
      <span class="t">Boss : les irréguliers</span>
      <span lang="ro" class="s muted">{view.bossVerbs.slice(0, 3).join(', ')}… · prêt à {Math.round(BOSS_UNLOCK * 100)} %</span>
    </span>
    <span class="pct">{Math.round(view.boss * 100)} %</span>
  </a>
{/if}

{#if sheet}
  <PreparerSheet mode={sheet} onclose={() => (sheet = null)} />
{/if}

{#snippet vdjBody()}
  {#if view?.vdj}
    <a class="vdj" href="#/apprendre/conjugaisons/verbe/{encodeURIComponent(view.vdj.id)}">
      <span class="lt"><span lang="ro">{view.vdj.inf}</span> <span class="muted fr">{view.vdj.fr}</span></span>
      <span class="forms" lang="ro">
        {#each view.vdjSlots as s}<span class="p">{s.person}</span><span class="f">{s.expected}</span>{/each}
      </span>
    </a>
  {/if}
{/snippet}

{#snippet tableBody()}
  <p class="lt">Complète le présent</p>
  <p class="note muted">Tape les 6 formes de <span lang="ro" class="b">{view?.vdj?.inf}</span>, sans regarder.</p>
{/snippet}

{#snippet sprintBody()}
  <p class="lt">Sprint de 60 secondes</p>
  <p class="note muted">Le plus de bonnes formes possible, avec tes réglages habituels.</p>
{/snippet}

{#snippet fini()}
  <Cigogne humeur="fiere" taille={96} />
  <b class="bravo">Verbe du jour maîtrisé !</b>
  <p class="note muted">Un nouveau verbe t’attend demain.</p>
{/snippet}

<style>
  .empty { margin-top: 14px; padding: 16px; }
  .lt { margin: 0; font-size: 19px; font-weight: 800; line-height: 1.25; }
  .fr { font-size: 15px; font-weight: 600; }
  .note { margin: 0; font-size: 14px; }
  .b { font-weight: 700; color: var(--text); }
  .vdj { display: grid; gap: 8px; text-decoration: none; color: var(--text); }
  .forms { display: grid; grid-template-columns: auto 1fr auto 1fr; gap: 4px 12px; font-size: 15px; }
  .forms .p { white-space: nowrap; }
  @media (max-width: 359px) { .forms { grid-template-columns: auto 1fr; } }
  .forms .p { color: var(--text-2); font-weight: 600; }
  .forms .f { color: var(--ocre); font-weight: 700; }
  .bravo { font-size: 19px; }
  .sec { font-size: 13px; font-weight: 800; color: var(--text-2); margin: 26px 2px 8px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border: 0; border-radius: 999px; background: none; box-shadow: inset 0 0 0 1.5px var(--chip-line); text-decoration: none; color: var(--text); font-weight: 700; font-size: 14px; cursor: pointer; }
  .due, .boss { display: flex; align-items: center; gap: 12px; width: 100%; background: var(--surface); border: 1px solid var(--card-line, var(--line)); border-radius: 18px; padding: 10px 14px; min-height: 60px; text-align: left; color: var(--text); text-decoration: none; cursor: pointer; font: inherit; }
  .due { margin-top: 18px; }
  .boss { margin-top: 14px; }
  .ico { width: 40px; height: 40px; flex: none; border-radius: 12px; background: var(--surface-2); display: grid; place-items: center; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .t { font-size: 15.5px; font-weight: 700; }
  .s { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pct { font-size: 14px; font-weight: 800; color: var(--ocre); }
  .chev { flex: none; color: var(--text-2); }
</style>
