<script lang="ts">
  // Un texte du Journal : écrire, faire corriger par l'IA (simulée pour l'instant), lire la correction.
  // Étapes : écrire → (accord, hors connexion, plafond) → attente → résultat. On peut quitter à chaque écran :
  // le texte est gardé en brouillon.
  import { onDestroy, onMount } from 'svelte'
  import { t } from '../../i18n'
  import type { MessageKey } from '../../i18n'
  import { allyShort } from '../../i18n/helpers'
  import { dayKey } from '../../engine/xp'
  import { correctedText, countSentences, journalLeft, JOURNAL_MAX_CHARS, parseCorrection, topicOf, verdictOf, type JournalCorrection, type JournalUsage } from '../../engine/journal'
  import { topicKey } from '../../engine/visites'
  import { simulatedJournalProvider } from '../../engine/journal-ai'
  import { loadConvPrefs, setAiConsent } from '../../db/conversation-data'
  import { addJournalKeep, countJournalUse, getJournalEntry, loadJournalUsage, saveJournalEntry } from '../../db/journal-data'
  import { go } from '../router.svelte'
  import { allySprite } from '../voyage/assets'
  import { feedback } from '../sfx'
  import InfoPage from '../conversation/InfoPage.svelte'
  import { getTargetLang } from '../../engine/langs'
  import { phrase, sansTraduction } from '../../engine/phrases-langue'

  let { id }: { id: string } = $props()
  // « nouveau~vPiata » : un nouveau texte sur le sujet d'une visite de Lire & parler.
  const [idBase, sujetVisite] = id.split('~')
  const day = dayKey(new Date())
  const nom = allyShort('bunica')
  const provider = simulatedJournalProvider()
  const ctl = new AbortController()
  let attente: AbortController | null = null

  type Phase = 'charge' | 'ecrire' | 'consent' | 'reseau' | 'plafond' | 'attente' | 'resultat' | 'absent'
  let phase = $state<Phase>('charge')
  let entryId = $state<string | undefined>()
  let prompt = $state(sujetVisite ?? topicOf(new Date()))
  let text = $state('')
  let saved = ''
  let usage = $state<JournalUsage | undefined>()
  let aiOn = $state(false)
  let consent = $state<boolean | undefined>()
  let correction = $state<JournalCorrection | null>(null)
  let error = $state('')
  let added = $state(0)
  let working = false
  let left = $derived(journalLeft(usage, day))

  onMount(async () => {
    const [prefs, u] = await Promise.all([loadConvPrefs().catch(() => null), loadJournalUsage().catch(() => undefined)])
    aiOn = !!prefs?.sim && prefs.consent !== false
    consent = prefs?.consent
    usage = u
    entryId = idBase === 'nouveau' ? undefined : idBase
    if (entryId) {
      const e = await getJournalEntry(entryId).catch(() => undefined)
      if (!e) { phase = 'absent'; return }
      text = saved = e.text
      prompt = e.prompt ?? prompt
      correction = parseCorrection(e.correction) ?? null
      phase = correction ? 'resultat' : 'ecrire'
    } else phase = 'ecrire'
  })
  onDestroy(() => { ctl.abort(); attente?.abort() })

  /** Garde le texte en brouillon (sans toucher à une correction déjà faite). */
  async function keep(): Promise<void> {
    const body = text.trim()
    if (!body || body === saved) return
    const e = await saveJournalEntry({ id: entryId, prompt, text: body, correction: correction ?? undefined })
    entryId = e.id
    saved = body
  }
  /** Retour : à Lire & parler si l'on vient d'une visite, sinon à la liste du Journal. */
  const back = () => (sujetVisite ? go('lire') : go('lire', 'journal'))
  async function leave() {
    try { if (phase !== 'resultat') await keep() } catch { /* quitter ne doit pas être bloqué par l'enregistrement */ }
    back()
  }

  async function ask() {
    if (working) return
    working = true
    error = ''
    try {
      await keep().catch(() => {})
      if (ctl.signal.aborted) return
      if (!navigator.onLine) { phase = 'reseau'; return }
      if (left === 0) { phase = 'plafond'; return }
      if (consent !== true) { phase = 'consent'; return }
      await run()
    } finally { working = false }
  }
  async function accept() {
    await setAiConsent(true)
    consent = true
    await run()
  }
  async function run() {
    if (ctl.signal.aborted) return
    const sent = text.trim() // le texte envoyé : ce qu'on garde même si le champ change pendant l'attente
    phase = 'attente'
    attente = new AbortController()
    const stop = () => attente?.abort()
    ctl.signal.addEventListener('abort', stop, { once: true })
    try {
      const c = await provider.correct(sent, attente.signal)
      // Le plafond ne compte que les corrections réussies : un texte qui n'est pas parti ne coûte rien.
      usage = await countJournalUse(day)
      const e = await saveJournalEntry({ id: entryId, prompt, text: sent, correction: c })
      entryId = e.id
      correction = c
      phase = 'resultat'
      void feedback(verdictOf(c) === 'bien' ? 'presque' : 'juste')
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return
      error = t('journal.erreurReseau')
      phase = 'ecrire'
    }
  }
  function cancel() { attente?.abort(); phase = 'ecrire' }

  async function addAll() {
    if (!correction) return
    added = await addJournalKeep(correction.keep).catch(() => 0)
    void feedback('juste')
  }

  let verdict = $derived(correction ? verdictOf(correction) : 'perfect')
  let sentences = $derived(countSentences(text))
</script>

{#snippet quit()}
  <button class="x" aria-label={t('journal.quitter')} onclick={leave}>
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
  </button>
{/snippet}

{#if phase === 'absent'}
  <InfoPage ally="bunica" title={t('journal.introuvable')} text="" cta={t('journal.retour')} onquit={leave} onconfirm={leave} />
{:else if phase === 'consent'}
  <InfoPage ally="bunica" mood="parle" title={t('journal.consentement.titre', { nom })} text={t(aiOn ? 'journal.consentement.simule' : 'journal.consentement.texte', { nom })} soft={aiOn ? t('journal.consentement.simulePlusTard', { nom }) : t('journal.consentement.doux')}
    link={t('confidentialite.lien')} onlink={() => go('profil', 'confidentialite')} cta={t('journal.consentement.accepter')} ctaGhost={t('journal.consentement.plusTard')} onquit={leave} onconfirm={accept} onghost={leave} />
{:else if phase === 'reseau'}
  <InfoPage ally="bunica" mood="surpris" title={t('journal.reseau.titre')} text={t('journal.reseau.texte', { nom })} cta={t('journal.reseau.cta')} ctaGhost={t('journal.quitter')} onquit={leave} onconfirm={leave} onghost={() => (phase = 'ecrire')} />
{:else if phase === 'plafond'}
  <InfoPage ally="bunica" title={t('journal.plafond.titre')} text={t('journal.plafond.texte')} cta={t('journal.plafond.cta')} onquit={leave} onconfirm={leave} />
{:else if phase === 'attente'}
  <section class="page">
    {@render quit()}
    <div class="mid" role="status">
      <img src={allySprite('bunica', 'pensif')} alt="" width="190" height="214" />
      <h1>{t('journal.attente.titre', { nom })}</h1>
      <p class="soft">{t('journal.attente.texte')}</p>
      <div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>
    <div class="foot"><button class="btn secondary block" onclick={cancel}>{t('journal.attente.annuler')}</button></div>
  </section>
{:else if phase === 'resultat' && correction}
  <section class="page">
    {@render quit()}
    <div class="hello">
      <img src={allySprite('bunica', 'content')} alt="" width="84" height="94" />
      <div class="bub"><p lang={getTargetLang()}>{phrase(verdict === 'bien' ? 'bienTravaille' : verdict === 'perfect' ? 'parfait' : 'presqueParfait')}</p>{#if !sansTraduction()}<small>{t(`journal.resultat.${verdict}` as MessageKey)}</small>{/if}</div>
    </div>
    <p class="txt" lang={getTargetLang()} aria-label={t('journal.resultat.texteAria')}>
      {#each correction.parts as p}{#if p.from !== undefined}<del><span class="sr">{t('journal.resultat.ancien')}</span>{p.from}</del> <ins>{p.text}</ins>{:else}{p.text}{/if}{/each}
    </p>
    {#if correction.keep.length}
      <h2>{t('journal.resultat.aRetenir')}</h2>
      <ul class="chips">
        {#each correction.keep as k (k.text)}<li lang={getTargetLang()}>{k.text}<small lang="fr">{k.fr}</small></li>{/each}
      </ul>
    {/if}
    <div class="foot">
      {#if correction.keep.length}
        {#if added > 0}<p class="ok" role="status"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>{t('journal.resultat.ajoute', { n: added })}</p>
        {:else}<button class="btn block" onclick={addAll}>{t('journal.resultat.ajouter')}</button>{/if}
      {/if}
      <button class="btn secondary block" onclick={back}>{t('journal.resultat.terminer')}</button>
    </div>
  </section>
{:else if phase === 'ecrire'}
  <section class="page">
    <div class="top">
      {@render quit()}
      <span class="tt">{t(`journal.sujets.${topicKey(prompt)}.titre` as MessageKey)}</span>
    </div>
    <p class="consigne">{t(`journal.sujets.${topicKey(prompt)}.consigne` as MessageKey)}</p>
    <textarea bind:value={text} lang={getTargetLang()} maxlength={JOURNAL_MAX_CHARS} placeholder={t('journal.placeholder')} aria-label={t('journal.zoneAria')} autocapitalize="sentences" autocorrect="off" spellcheck="false"></textarea>
    <p class="meta"><span>{t('journal.phrases', { n: sentences })}</span>{#if aiOn && left <= 1}<span>{t('journal.restantes', { n: left })}</span>{/if}</p>
    {#if error}<p class="err" role="alert">{error}</p>{/if}
    {#if !aiOn}<p class="soft">{t('journal.desactive')}</p>{/if}
    <div class="foot">
      {#if aiOn}<button class="btn block" disabled={!text.trim()} onclick={ask}>{t('journal.corriger')}</button>{/if}
      <button class="btn secondary block" disabled={!text.trim()} onclick={async () => { await keep().catch(() => {}); back() }}>{t('journal.brouillonBtn')}</button>
    </div>
  </section>
{/if}

<style>
  .page { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px); }
  .top { display: flex; align-items: center; gap: 10px; }
  .tt { flex: 1; text-align: center; margin-right: 34px; font-size: 15px; font-weight: 700; color: var(--text-2); }
  .x { width: 44px; height: 44px; margin-left: -9px; flex: none; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  textarea { min-height: 260px; resize: none; background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 18px; padding: 18px; font: inherit; font-size: 20px; line-height: 1.6; font-weight: 500; color: var(--text); }
  textarea:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
  .consigne { margin: 0; font-size: 17px; line-height: 1.45; font-weight: 600; }
  .meta { display: flex; justify-content: space-between; gap: 10px; margin: 0; font-size: 14px; color: var(--text-2); }
  .soft { margin: 0; font-size: 15px; line-height: 1.5; color: var(--text-2); }
  .err { margin: 0; font-size: 14px; color: var(--accent); }
  .foot { margin-top: auto; display: flex; flex-direction: column; gap: 12px; position: sticky; bottom: 0; background: var(--bg); padding: 8px 0 4px; }
  .mid { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 8px; }
  .mid img { max-width: 60%; height: auto; }
  h1 { margin: 12px 0 0; font-size: 26px; }
  h2 { margin: 12px 0 0; font-size: 16px; }
  .dots { display: flex; gap: 10px; margin-top: 18px; }
  .dots i { width: 14px; height: 14px; border-radius: 50%; background: var(--accent-btn); animation: dot 1.2s ease-in-out infinite; }
  .dots i:nth-child(2) { animation-delay: .2s; } .dots i:nth-child(3) { animation-delay: .4s; }
  @keyframes dot { 0%, 100% { opacity: .3; } 50% { opacity: 1; } }
  .hello { display: flex; align-items: flex-start; gap: 4px; }
  .hello img { margin: -10px 0 0 -8px; flex: none; }
  .bub { flex: 1; background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 18px; padding: 14px 16px; margin-top: 8px; }
  .bub p { margin: 0; font-size: 20px; font-weight: 700; line-height: 1.35; }
  .bub small { display: block; margin-top: 6px; font-size: 15px; color: var(--text-2); }
  .txt { margin: 8px 0 0; font-size: 20px; line-height: 1.8; font-weight: 500; }
  del { color: #a8221a; text-decoration-thickness: 2px; }
  ins { background: #d9f3cb; color: #245c18; border-radius: 7px; padding: 2px 7px; text-decoration: none; font-weight: 700; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .chips { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 10px; }
  .chips li { background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 16px; padding: 12px 18px; font-size: 19px; font-weight: 700; }
  .chips small { display: block; font-size: 14px; font-weight: 500; color: var(--text-2); }
  .ok { margin: 0; display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; font-size: 16px; font-weight: 700; color: #245c18; }
  @media (prefers-reduced-motion: reduce) { .dots i { animation: none; opacity: .7; } }
  :global(:root.reduce-motion) .dots i { animation: none; opacity: .7; }
</style>
