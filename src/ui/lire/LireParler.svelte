<script module lang="ts">
  // Visite choisie : gardée quand on revient sur la page après une étape.
  let memorisee: string | null = null
</script>

<script lang="ts">
  import Cible from '../Cible.svelte'
  // Lire & parler : « la visite en trois temps » (choix de Léo). Une visite = une histoire, une conversation avec le
  // même personnage (quand elle existe) et un texte à écrire sur le même sujet. Un seul bouton rouge : la suite.
  import { liveQuery } from 'dexie'
  import { t } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  import { tx, getTargetLang } from '../../engine/langs'
  import { STORIES } from '../../db/histoires-data'
  import { listJournal } from '../../db/journal-data'
  import { CONVERSATION_GUIDEE_OUVERTE } from '../../engine/offre'
  import { CONVERSATIONS } from '../../db/conversation-data'
  import { wordCount } from '../../engine/histoires'
  import { buildVisit, currentVisit, topicKey, CONV_OF_STORY, type Visit } from '../../engine/visites'
  import { allySprite } from '../voyage/assets'
  import { convLive } from '../conversation/store'
  import { storiesLive } from './store'
  import Ligne from '../apprendre/Ligne.svelte'

  const progress = storiesLive()
  const convs = convLive()
  const journal = liveQuery(() => listJournal())
  const lang = getTargetLang()
  let chosen = $state<string | null>(memorisee)
  $effect(() => { memorisee = chosen })

  let visits = $derived.by(() => {
    if (!$progress || !$convs || !$journal) return null
    const written = new Set($journal.map((e) => e.prompt ?? ''))
    return STORIES.map((story) => {
      const convId = CONV_OF_STORY[story.id]
      return buildVisit({ story, progress: $progress[story.id], convId: CONVERSATION_GUIDEE_OUVERTE && CONVERSATIONS.some((c) => c.id === convId) ? convId : undefined, conv: $convs.progress, written })
    })
  })
  let cur = $derived(visits ? (visits.find((v) => v.story.id === chosen) ?? currentVisit(visits)) : undefined)
  // Une visite mémorisée qui n'existe pas dans cette langue est oubliée.
  $effect(() => { if (visits && chosen && !visits.some((v) => v.story.id === chosen)) chosen = null })
  let others = $derived((visits ?? []).filter((v) => v !== cur))
  let upcoming = $derived(others.filter((v) => v.next >= 0))
  let finished = $derived(others.filter((v) => v.next < 0))
  let readCount = $derived((visits ?? []).filter((v) => v.steps[0].done).length)

  const stepLabel = { lire: 'lireParler.visite.lire', parler: 'lireParler.visite.parler', ecrire: 'lireParler.visite.ecrire' } as const
  const nom = (v: Visit) => allyShort(v.story.ally)
  const total = (v: Visit) => v.story.blocks.length
  const minutes = (v: Visit) => Math.max(1, Math.round(wordCount(v.story) / 90))
  const href = (v: Visit, kind: string): string =>
    kind === 'lire' ? `#/lire/histoire/${encodeURIComponent(v.story.id)}~v`
    : kind === 'parler' ? `#/lire/conversation/${encodeURIComponent(CONV_OF_STORY[v.story.id])}`
    : `#/lire/journal/nouveau~${v.topic}`
  const cta = (v: Visit): string => {
    const k = v.steps[v.next]?.kind
    return k === 'lire' ? (v.started ? t('lireParler.visite.continuer') : t('lireParler.visite.commencer')) : k === 'parler' ? t('lireParler.visite.parlerAvec', { nom: nom(v) }) : t('lireParler.visite.ecrireCta')
  }
  const sub = (v: Visit, kind: string): string => {
    const s = v.steps.find((x) => x.kind === kind)!
    const p = $progress?.[v.story.id]
    if (kind === 'lire') return s.done ? t('lireParler.visite.lireFait', { n: p?.best ?? 0 }) : v.started && p && p.pos > 0 ? t('lireParler.visite.lireReprise', { n: Math.min(p.pos + 1, total(v)), total: total(v) }) : t('lireParler.visite.lireSous', { min: minutes(v) })
    if (kind === 'parler') return s.done ? t('lireParler.visite.parlerFait', { n: $convs?.progress[CONV_OF_STORY[v.story.id]]?.best ?? 0 }) : t('lireParler.visite.parlerSous')
    return s.done ? t('lireParler.visite.ecrireFait') : t('lireParler.visite.ecrireSous')
  }
</script>

<section>
  <header class="top">
    <h1>{t('lireParler.titre')}</h1>
    {#if cur}<p class="sub muted">{cur.steps.length === 2 ? t('lireParler.visite.sous2') : t('lireParler.visite.sous')}</p>{/if}
  </header>

  {#if !STORIES.length}
    <p class="muted">{t('lireParler.visite.vide')}</p>
  {:else if cur}
    <div class="visite">
      <div class="vh">
        <img src={allySprite(cur.story.ally, cur.next === 1 && cur.steps[1]?.kind === 'parler' ? 'parle' : 'content')} alt="" width="64" height="70" />
        <div class="grow">
          <span class="kick muted">{cur.next < 0 ? t('lireParler.visite.kickerFin') : t('lireParler.visite.kicker', { lieu: tx(cur.story.where) })}</span>
          <h2 lang={lang}><Cible text={cur.story.title} part="texte" /></h2>
        </div>
      </div>
      {#if cur.next < 0}<p class="muted fin">{t('lireParler.visite.finie', { nom: nom(cur) })}</p>{/if}
      <ol style={`--n: ${cur.steps.length}`}>
        {#each cur.steps as s, i (s.kind)}
          <li class:ok={s.done} class:cur={i === cur.next}>
            <a class="step" href={href(cur, s.kind)} aria-current={i === cur.next ? 'step' : undefined}>
              <span class="k"><span aria-hidden="true">{s.done ? '✓' : i + 1} · </span>{t(stepLabel[s.kind])}</span>
              <span class="s">{sub(cur, s.kind)}</span>
            </a>
          </li>
        {/each}
      </ol>
      {#if cur.next >= 0}<a class="btn block go" href={href(cur, cur.steps[cur.next].kind)}>{cta(cur)}</a>{/if}
    </div>

    {#if upcoming.length}
      <h3>{t('lireParler.visite.suivantes')}</h3>
      <div class="card list">
        {#each upcoming as v (v.story.id)}
          <button class="vis" onclick={() => { chosen = v.story.id; window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
            <img src={allySprite(v.story.ally)} alt="" width="44" height="48" />
            <span class="grow"><span class="t" lang={lang}><Cible text={v.story.title} part="texte" /></span><span class="s">{nom(v)} · {tx(v.story.where)}</span></span>
            <span class="dots" role="img" aria-label={v.steps.map((x) => `${t(stepLabel[x.kind])} ${x.done ? '✓' : '…'}`).join(', ')}>{#each v.steps as x (x.kind)}<i class:on={x.done}></i>{/each}</span>
          </button>
        {/each}
      </div>
    {/if}
    {#if finished.length}
      <h3>{t('lireParler.visite.faites')}</h3>
      <div class="card list">
        {#each finished as v (v.story.id)}
          <button class="vis" onclick={() => { chosen = v.story.id; window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
            <img src={allySprite(v.story.ally)} alt="" width="44" height="48" />
            <span class="grow"><span class="t" lang={lang}><Cible text={v.story.title} part="texte" /></span><span class="s">{nom(v)} · {tx(v.story.where)}</span></span>
            <span class="dots" role="img" aria-label={v.steps.map((x) => `${t(stepLabel[x.kind])} ✓`).join(', ')}>{#each v.steps as x (x.kind)}<i class:on={x.done}></i>{/each}</span>
          </button>
        {/each}
      </div>
    {/if}
  {/if}

  <h3>{t('lireParler.visite.quandTuVeux')}</h3>
  <div class="card list">
    {#if STORIES.length}
      <Ligne icone="liste" titre={t('lireParler.visite.toutes')} sous={t('lireParler.visite.toutesSous', { n: readCount, total: STORIES.length })} href="#/lire/histoires" />
    {/if}
    <Ligne icone="nouveaux" titre={t('lireParler.visite.journal')} sous={t('lireParler.visite.journalSous')} href="#/lire/journal" />
  </div>
</section>

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .top h1 { margin: 0; font-size: 28px; font-weight: 800; line-height: 1.2; }
  .sub { margin: 2px 0 4px; font-size: 15px; line-height: 1.4; }
  h3 { margin: 8px 0 -4px; font-size: 18px; font-weight: 800; }
  .visite { background: var(--surface); border: 1px solid var(--card-line, var(--line)); border-radius: 18px; padding: 16px; display: grid; gap: 12px; }
  .vh { display: flex; align-items: center; gap: 12px; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .kick { font-size: 14px; }
  .visite h2 { margin: 2px 0 0; font-size: 24px; font-weight: 800; line-height: 1.2; }
  .vh img { flex: none; }
  .fin { margin: 0; font-size: 15px; }
  ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 6px; }
  .step { display: flex; flex-direction: column; gap: 2px; min-height: 76px; padding: 10px 8px; border-radius: 12px; background: var(--surface-2); color: var(--text); text-decoration: none; text-align: center; }
  li.ok .step { background: #d9f3cb; color: #245c18; }
  li.ok .s { color: #245c18; }
  li.cur .step { background: var(--accent-btn); color: #fff; }
  li.cur .s { color: #fff; }
  .k { font-size: 15px; font-weight: 800; }
  .t { font-size: 16px; font-weight: 700; line-height: 1.3; }
  .s { font-size: 12.5px; line-height: 1.3; color: var(--text-2); }
  .go, .go:hover, .go:visited { min-height: 56px; text-decoration: none; }
  .vis { width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px 14px; border: 0; background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; min-height: 64px; }
  .vis + .vis { border-top: 0; box-shadow: inset 0 1px 0 var(--line); }
  .vis .grow { display: flex; flex-direction: column; }
  .dots { display: flex; gap: 5px; margin-left: auto; }
  .dots i { width: 10px; height: 10px; border-radius: 50%; background: #fff; border: 1.5px solid #b9a98f; }
  .dots i.on { background: var(--accent-btn); border-color: var(--accent-btn); }
  .list { padding: 0; overflow: hidden; }
  .list :global(.ligne + .ligne), .list :global(a.ligne + a.ligne) { border-top: 1px solid var(--line); }
</style>
