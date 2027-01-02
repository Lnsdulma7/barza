<script lang="ts">
  import { t } from '../../i18n'
  import { gloss, tx } from '../../engine/langs'
  import { endFlow } from '../jour/apprendre'
  // G2 · Leçon (maquette validée le 2026-12-09, version pédagogique v0.13) : à voir avant, l'idée,
  // une scène de la vraie vie, la règle pas à pas avec petits tests, à retenir, exemples avec audio
  // et mots touchables, piège à éviter, puis « S'exercer ». Les mots de grammaire soulignés
  // ouvrent leur explication (glossaire).
  import { liveQuery } from 'dexie'
  import { loadGrammarContext } from '../../db/grammar-data'
  import { addItemToReviews } from '../../db/quiz-data'
  import { themeOfLesson, themeTitle } from '../../engine/grammar'
  import { renderMarkdown } from '../../engine/markdown'
  import type { CardItem } from '../../engine/packs'
  import { normalize } from '../../engine/quiz'
  import { go } from '../router.svelte'
  import { retourVers } from '../retour-apprendre'
  import { programme } from '../apprendre/programme.svelte'
  import LeconBlocs from '../LeconBlocs.svelte'
  import { canSpeak, speakTarget } from '../speech'

  let { lessonId }: { lessonId: string } = $props()

  const ctx = liveQuery(() => loadGrammarContext())

  let lesson = $derived($ctx?.idx.lessonById.get(lessonId))
  let position = $derived.by(() => {
    if (!$ctx || !lesson) return ''
    const theme = themeOfLesson(lesson.id)
    const same = $ctx.idx.lessons.filter((l) => themeOfLesson(l.id) === theme)
    return t('lecon.position', { theme: themeTitle(theme), n: same.indexOf(lesson) + 1, total: same.length, niveau: lesson.level })
  })

  /** Formes du vocabulaire → élément, pour les mots touchables. */
  let lexicon = $derived.by(() => {
    const m = new Map<string, CardItem>()
    for (const it of $ctx?.vocab.values() ?? []) {
      const forms = [it.text.replace(/^a\s+/, ''), ...(it.type === 'vocab' ? Object.values(it.forms ?? {}) : [])]
      for (const f of forms) if (!f.includes(' ') && !m.has(normalize(f))) m.set(normalize(f), it)
    }
    return m
  })

  // La liste des leçons se rouvrira sur le thème de la dernière leçon vue.
  $effect(() => { if (lesson) programme.theme = themeOfLesson(lesson.id) })

  let word = $state<{ text: string; item?: CardItem } | null>(null)
  let added = $state(false)

  function tap(w: string) {
    added = false
    word = { text: w.replace(/[.,!?;:«»"“”]/g, ''), item: lexicon.get(normalize(w)) }
  }

  async function add() {
    if (word?.item) added = await addItemToReviews(word.item.id)
  }
  // Arrivée normale dans Apprendre : on sort du fil « Aujourd'hui ».
  endFlow()
</script>

{#snippet listen(text: string)}
  {#if canSpeak()}
    <button class="listen" aria-label={t('commun.ecouter')} onclick={() => speakTarget(text)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
    </button>
  {/if}
{/snippet}

{#snippet roLine(text: string)}
  <span lang="ro" class="ro">
    {#each text.split(' ') as w, i}{#if i}{' '}{/if}<button class="w" onclick={() => tap(w)}>{w}</button>{/each}
  </span>
{/snippet}

{#if $ctx && !lesson}
  <p class="muted">{t('lecon.disparue')} <a href="#/apprendre">{t('lecon.retour')}</a></p>
{:else if lesson}
  <section>
    <div class="head">
      <a href="#/apprendre/grammaire" onclick={retourVers(/^apprendre\/grammaire($|\/memo|\/lecon\/)/)} aria-label={t('lecon.retour')} class="icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
      </a>
      <div class="grow">
        <span class="muted xs">{position}</span>
        <h1>{tx(lesson.title)}</h1>
      </div>
      <a href="#/apprendre/grammaire/memo" aria-label={t('lecon.ouvrirMemo')} class="icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>
      </a>
    </div>
    <div class="frise" aria-hidden="true"></div>

    {#if lesson.before?.length}
      <p class="before">
        <span class="muted">{t('lecon.aVoirAvant')}</span>
        {#each lesson.before as id, i}{#if i}<span class="muted">{' · '}</span>{/if}<a href="#/apprendre/grammaire/lecon/{encodeURIComponent(id)}">{tx($ctx?.idx.lessonById.get(id)?.title) || id}</a>{/each}
      </p>
    {/if}

    {#if lesson.steps?.length}
      <LeconBlocs idea={lesson.idea ? tx(lesson.idea) : undefined} scene={lesson.scene} steps={lesson.steps} recap={tx(lesson.body)} onTap={tap} />
    {:else}
      <div class="md">{@html renderMarkdown(tx(lesson.body))}</div>
    {/if}

    {#if lesson.examples?.length}
      <span class="label">{t('lecon.exemples')}</span>
      {#each lesson.examples as ex}
        <div class="ex">
          <span class="grow">
            {@render roLine(ex.text)}
            <span class="muted fr">{gloss(ex)}</span>
          </span>
          {@render listen(ex.text)}
        </div>
      {/each}
    {/if}

    {#if lesson.pitfall}
      <div class="pitfall">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>
        <div class="md small">{@html renderMarkdown(tx(lesson.pitfall))}</div>
      </div>
    {/if}

    {#if lesson.region}
      <div class="mdnote">
        <span class="badge">MD</span>
        <p>{tx(lesson.region.note)}</p>
      </div>
    {/if}

    <div class="bottom">
      {#if $ctx?.progress.get(lesson.id)?.state === 'arevoir'}
        <button class="btn secondary block" onclick={() => go('apprendre', `grammaire/rappel/${encodeURIComponent(lesson.id)}`)}>{t('lecon.rappel')}</button>
      {/if}
      <button class="btn block big braise" onclick={() => go('apprendre', `grammaire/exercices/${encodeURIComponent(lesson.id)}`)}>
        {t('lecon.exercer', { n: lesson.exercises.length })}
      </button>
      <span class="muted xs center">{t('lecon.voix')}</span>
    </div>
  </section>

  {#if word}
    <div class="scrim" role="presentation" onclick={() => (word = null)}></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label={t('lecon.mot')}>
      <div class="handle" aria-hidden="true"></div>
      <div class="wrow">
        <span lang="ro" class="wt">{word.item ? word.item.text : word.text}</span>
        {@render listen(word.item ? word.item.text : word.text)}
      </div>
      {#if word.item}
        <span>{word.item.fr}</span>
        <button class="btn secondary block" disabled={added} onclick={add}>{added ? t('lecon.ajoute') : t('lecon.ajouter')}</button>
      {:else}
        <span class="muted">{t('lecon.pasDansPacks')}</span>
      {/if}
      <button class="btn block" onclick={() => (word = null)}>{t('lecon.fermer')}</button>
    </div>
  {/if}

{/if}

<style>
  section { display: flex; flex-direction: column; gap: 12px; }
  .head { display: flex; align-items: center; gap: 4px; margin: 0 -8px; }
  .head h1 { margin: 0; font-size: 22px; font-weight: 700; }
  .icon { width: 44px; height: 44px; flex: none; display: grid; place-items: center; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .xs { font-size: 12px; }
  .center { text-align: center; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); margin-top: 4px; }

  .md { font-size: 15px; line-height: 1.55; }
  .md.small { font-size: 14px; line-height: 1.45; }
  .md :global(p) { margin: 0 0 .6em; }
  .md :global(p:last-child) { margin-bottom: 0; }
  .md :global(strong) { color: var(--ocre); }
  .md :global(ul) { margin: 0 0 .6em; padding-left: 1.2em; }
  .md :global(table) { width: 100%; border-collapse: collapse; background: var(--surface); border: 0; border-radius: 10px; overflow: hidden; margin: 0 0 .6em; font-size: 14px; }
  .md :global(th), .md :global(td) { text-align: left; padding: 7px 8px; border-top: 1px solid var(--line); vertical-align: top; }
  .md :global(thead th) { border-top: 0; font-size: 12px; color: var(--text-2); font-weight: 600; }
  .md :global(tbody th) { font-size: 13px; color: var(--text-2); font-weight: 500; }
  .before { margin: 0; font-size: 14px; line-height: 1.5; }
  .before a { color: var(--text); }

  .ex { display: flex; align-items: center; gap: 12px; padding: 10px 12px; background: var(--surface); border: 0; border-radius: 10px; }
  .ro { font-size: 16px; font-weight: 600; line-height: 1.5; }
  .fr { font-size: 13px; }
  .w { background: none; border: 0; padding: 0; font: inherit; color: inherit; cursor: pointer; border-bottom: 1px dotted var(--text-2); }
  .listen { flex: none; width: 40px; height: 40px; border-radius: 999px; background: var(--surface-2); border: 0; display: grid; place-items: center; cursor: pointer; padding: 0; }

  .pitfall { display: flex; gap: 10px; padding: 10px 12px; background: var(--surface-2); border-radius: 10px; }
  .pitfall svg { flex: none; margin-top: 3px; }
  .mdnote { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border: 0; border-radius: 10px; }
  .mdnote p { margin: 0; font-size: 14px; line-height: 1.45; }
  .badge { flex: none; font-size: 11px; font-weight: 700; color: #1c140c; background: var(--ocre); border-radius: 10px; padding: 1px 6px; margin-top: 2px; }

  /* Collé à la barre d'onglets, sur fond plein : le texte ne passe plus entre le bouton et la barre (audit UX, option A). */
  .bottom { position: sticky; bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 6px; padding: 12px 0 10px; background: var(--bg); box-shadow: 0 -18px 18px -6px var(--bg); }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }

  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  .wrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .wt { font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .btn.secondary:disabled { opacity: .7; }
</style>
