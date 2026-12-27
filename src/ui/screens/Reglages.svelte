<script lang="ts">
  import { mailto, lire as lireSignalements } from '../../engine/signalement'
  import { signalements, supprimer } from '../signalement/etat.svelte'
  // Réglages et sauvegarde (audit UX/UI 2026-12-16) : sortis du bas du Profil vers un écran à part,
  // ouvert par la roue dentée du Profil. Contenu et comportements inchangés.
  import { iaSimuleeOuverte } from '../../engine/offre'
  import { playMotif } from '../sfx'
  import { VIBRATIONS } from '../../engine/sfx-motifs'
  import { liveQuery } from 'dexie'
  import { db, DEFAULT_PROFILE, DEFAULT_SETTINGS, requestPersistence, type Settings } from '../../db/db'
  import { dayKey } from '../../engine/xp'
  import { minutesFor } from '../../engine/minutes'
  import MinutesSheet from '../xp/MinutesSheet.svelte'
  import VoiceSheet from '../VoiceSheet.svelte'
  import { placementFor } from '../../engine/placement'
  import { openPlacementTest } from '../onboarding/state.svelte'
  import Priorites from '../onboarding/etapes/Priorites.svelte'
  import type { Priorite } from '../../engine/priorites'
  import { patchProfile } from '../../db/onboarding'
  import { exportAll, downloadBackup, importAll } from '../../db/backup-io'
  import { clearJour } from '../jour/reprise'
  import { isNativeApp } from '../../platform/native'
  import { parseBackup, type ParsedBackup } from '../../db/backup'
  import { disableReminders, enableReminders, reminderSupport, showExampleReminder, type ReminderSupport } from '../reminders'
  import Switch from '../kit/Switch.svelte'
  import { CITIES, cityOf } from '../../engine/theme-auto'
  import SubHead from '../progress/SubHead.svelte'
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import LangSheet from '../LangSheet.svelte'
  import { changeTargetLang, changeUiLang } from '../../i18n/ui-lang'
  import { getTargetLang, getUiLang, LANG_NAMES, LEARN_LANGS, UI_LANGS, type LangCode } from '../../engine/langs'

  let langChanging = $state(false)
  let langOpen = $state(false)
  async function switchLang(lang: LangCode) {
    langChanging = true
    try { await changeUiLang(lang) } catch { langChanging = false }
  }

  async function switchTarget(lang: LangCode) {
    langChanging = true
    try { await changeTargetLang(lang) } catch { langChanging = false }
  }

  const settings = liveQuery(() => db.settings.get('me'))
  const profile = liveQuery(() => db.profile.get('me'))
  let minutesNow = $derived(minutesFor({ ...DEFAULT_PROFILE, ...($profile ?? {}) }, dayKey(new Date())))
  let minutesOpen = $state(false)
  let voiceLang = $state<LangCode | null>(null)
  /** Page des priorités, ouverte par-dessus les réglages. */
  let priorites = $state<Priorite[] | null>(null)
  async function savePriorites() {
    await patchProfile({ priorites: $state.snapshot(priorites) ?? [] })
    priorites = null
  }
  let s = $derived<Settings>({ ...DEFAULT_SETTINGS, ...($settings ?? {}) })

  let persisted = $state<boolean | null>(null)
  navigator.storage?.persisted?.().then((p) => (persisted = p))

  // Rappels discrets (P-R1 à P-R3).
  let support = $state<ReminderSupport | null>(null)
  let remindersBusy = $state(false)
  reminderSupport().then((r) => (support = r))
  let remindersOn = $derived(!!s.reminders && support === 'ok')
  async function toggleReminders(box: HTMLInputElement) {
    remindersBusy = true
    try {
      if (box.checked) support = await enableReminders()
      else await disableReminders()
    } finally {
      remindersBusy = false
      // Permission refusée ou ignorée : la case revient à l'état réel.
      box.checked = remindersOn
    }
  }
  function lastShownLabel(day?: string): string {
    if (!day) return t('reglages.aucunPourLInstant')
    const [y, m, d] = day.split('-').map(Number)
    return t('reglages.le', { date: new Date(y, m - 1, d).toLocaleDateString(localeOf(), { weekday: 'long', day: 'numeric', month: 'long' }) })
  }

  let message = $state('')
  let safetyShared = false
  let pending = $state<{ text: string; preview: ParsedBackup['summary'] } | null>(null)

  async function save(patch: Partial<Settings>) {
    await db.settings.put({ ...s, ...patch, id: 'me' })
  }

  async function onExport() {
    try {
      await downloadBackup(await exportAll(__APP_VERSION__))
      message = t('reglages.exportee')
    } catch (err) {
      console.error('Export impossible', err)
      message = t('reglages.exportEchec')
    }
  }

  async function onFile(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0]
    if (!file) return
    const text = await file.text()
    try {
      pending = { text, preview: (await parseBackup(text)).summary }
      message = ''
    } catch (err) {
      message = (err as Error).message
    }
  }

  async function confirmImport() {
    if (!pending) return
    // Filet de sécurité : on exporte l'état actuel avant de le remplacer.
    if (!safetyShared) {
      try {
        await downloadBackup(await exportAll(__APP_VERSION__, 'pre-update'))
      } catch (err) {
        console.error('Sauvegarde de sécurité impossible', err)
        message = t('reglages.sauvegardeEchec')
        return
      }
      // Dans l'app (Android ou iPhone), on ne sait pas si le fichier a bien été enregistré : second appui demandé.
      if (isNativeApp()) {
        safetyShared = true
        message = t('reglages.sauvegardeVerifier')
        return
      }
    }
    safetyShared = false
    const sum = await importAll(pending.text)
    signalements.liste = lireSignalements()
    // La session du jour quittée en route appartenait à l'ancienne progression.
    clearJour('ro')
    clearJour('en')
    pending = null
    message = t('reglages.importee', { cartes: sum.cards, revisions: sum.reviews })
  }

  async function onPersist() {
    persisted = await requestPersistence()
  }
</script>

<section>
  <SubHead title={t('reglages.titre')} />

  <div class="card group">
    <label class="row vol"><span>{t('reglages.langue')}</span>
      <select value={getUiLang()} disabled={langChanging} aria-label={t('reglages.langueAria')} onchange={(e) => switchLang(e.currentTarget.value as LangCode)}>
        {#each UI_LANGS as l}<option value={l.code} lang={l.code}>{l.name}</option>{/each}
      </select></label>
    <button class="row" onclick={() => (langOpen = true)} aria-haspopup="dialog" disabled={langChanging} aria-label={t('reglages.langueAppriseAria')}>
      <span>{t('reglages.langueApprise')}</span><span class="val">{LANG_NAMES[getTargetLang()]}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></span>
    </button>
    <p class="note">{t('reglages.langueAppriseRecharge')}</p>
    {#if getTargetLang() !== 'ro'}<p class="note">{t('reglages.langueAppriseApercu')}</p>{/if}
    {#if langChanging}<p class="note" role="status">{t('reglages.langueChange')}</p>{/if}
    <button class="row" onclick={() => (minutesOpen = true)} aria-haspopup="dialog">
      <span class="lbl">{t('minutes.titre')}<small>{t(`minutes.rythme.${minutesNow}`)}</small></span><span class="val">{t('minutes.valeur', { n: minutesNow })}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></span>
    </button>
    <Switch label={t('reglages.sons')} checked={s.sounds} onchange={(e) => { const on = e.currentTarget.checked; save({ sounds: on }); if (on) playMotif('juste') }} />
    <Switch label={t('reglages.musique')} checked={s.music !== false} disabled={!s.sounds} onchange={(e) => save({ music: e.currentTarget.checked })} />
    {#if s.music !== false && s.sounds}
      <label class="row vol"><span>{t('reglages.volume')}</span>
        <input type="range" min="5" max="100" step="5" value={Math.round((s.musicVolume ?? 0.35) * 100)} aria-label={t('reglages.volume')}
          onchange={(e) => save({ musicVolume: Number(e.currentTarget.value) / 100 })} /></label>
    {/if}
    <Switch label={t('reglages.themeAuto')} checked={s.themeAuto === true} onchange={(e) => save({ themeAuto: e.currentTarget.checked })} />
    {#if s.themeAuto}
      <label class="row vol"><span>{t('reglages.ville')}</span>
        <select value={cityOf(s.themeCity).id} aria-label={t('reglages.villeAria')} onchange={(e) => save({ themeCity: e.currentTarget.value })}>
          {#each CITIES as c}<option value={c.id}>{c.name}</option>{/each}
        </select></label>
    {/if}
    <Switch label={t('reglages.silencieux')} checked={s.silent === true} onchange={(e) => save({ silent: e.currentTarget.checked })} />
    <p class="muted note">{t('reglages.silencieuxAide')}</p>
    <Switch label={t('reglages.vibrations')} checked={s.vibrations} onchange={(e) => { const on = e.currentTarget.checked; save({ vibrations: on }); if (on) navigator.vibrate?.(VIBRATIONS.faux) }} />
    <Switch label={t('reglages.reduire')} checked={s.reduceMotion} onchange={(e) => save({ reduceMotion: e.currentTarget.checked })} />
    {#each LEARN_LANGS as l}
      <button class="row" onclick={() => (voiceLang = l.code)} aria-haspopup="dialog">
        <span>{t('voix.ligne', { langue: l.name })}</span><span class="val">{s.voices?.[l.code] ? t('voix.perso') : t('voix.auto')}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></span>
      </button>
    {/each}
  </div>
  {#if s.themeAuto}<p class="muted note">{t('reglages.themeAutoNote')}</p>{/if}
  <p class="muted note">{t('reglages.prononciation')}</p>

  <h2>{t('convReglages.titre')}</h2>
  <div class="card group">
    <Switch label={t('convReglages.ia')} checked={s.aiConsent === true} disabled={s.aiConsent === undefined} onchange={(e) => save({ aiConsent: e.currentTarget.checked })} />
    <p class="muted note">{t('convReglages.iaAide')} <a href="#/profil/confidentialite">{t('confidentialite.lien')}</a></p>
    <Switch label={t('convReglages.sim')} checked={s.aiSim === true || iaSimuleeOuverte()} disabled={iaSimuleeOuverte()} onchange={(e) => save({ aiSim: e.currentTarget.checked })} />
    <p class="muted note">{t('convReglages.simAide')}</p>
  </div>

  <h2>{t('reglages.rappels')}</h2>
  <div class="card group">
    <Switch label={t('reglages.rappelsDiscrets')} checked={remindersOn} disabled={remindersBusy || (support !== null && support !== 'ok')}
      onchange={(e) => toggleReminders(e.currentTarget)} />
  </div>
  {#if support === 'pas-installee' || support === 'non-supporte'}
    <p class="tint">{t('reglages.pasInstallee')}</p>
  {:else if support === 'bloquees'}
    <p class="tint">{t('reglages.bloquees')}</p>
  {:else if remindersOn}
    <p class="muted note"><strong class="ok">{t('reglages.actifs')}</strong> {t('reglages.dernierRappel', { quand: lastShownLabel(s.reminderLastShownDay) })}</p>
    <p class="muted note">
      {t('reglages.chromeDecide')}
    </p>
    <button class="btn secondary block" onclick={() => showExampleReminder()}>{t('reglages.exemple')}</button>
  {:else}
    <p class="muted note">
      {t('reglages.desactives')}
    </p>
  {/if}

  <h2>{t('reglages.sauvegarde')}</h2>
  <p class="muted note">{t('reglages.donnees')}</p>
  <div class="stack">
    <button class="btn block" onclick={onExport}>{t('reglages.exporter')}</button>
    <label class="btn secondary block">
      {t('reglages.importer')}
      <input type="file" accept="application/json,.json" onchange={onFile} hidden />
    </label>
  </div>
  {#if pending}
    <div class="tint">
      <p>
        {t('reglages.apercu', { date: new Date(pending.preview.exportedAt).toLocaleDateString(localeOf()), cartes: pending.preview.cards, revisions: pending.preview.reviews, xp: pending.preview.xp })}
      </p>
      <div class="pair">
        <button class="btn" onclick={confirmImport}>{t('reglages.remplacer')}</button>
        <button class="btn secondary" onclick={() => { pending = null; safetyShared = false }}>{t('reglages.annuler')}</button>
      </div>
    </div>
  {/if}
  {#if message}<p class="msg" role="status">{message}</p>{/if}
  <p class="muted note">
    {t('reglages.stockage')}
    {#if persisted === null}{t('reglages.inconnu')}{:else if persisted}{t('reglages.oui')}{:else}{t('reglages.non')} · <button class="link" onclick={onPersist}>{t('reglages.demander')}</button>{/if}
  </p>

  <h2>{t('signalement.reglages.titre')}</h2>
  <p class="muted note">{t('signalement.reglages.aide')}</p>
  {#if signalements.liste.length === 0}
    <p class="muted note">{t('signalement.reglages.vide')}</p>
  {:else}
    <div class="card group">
      {#each signalements.liste as r (r.id)}
        <div class="sig-ligne">
          <span class="grow">
            <b>{t(`signalement.motifs.${r.motif}`)}</b>
            <span class="muted small12">{r.prompt ?? r.itemId ?? r.ecran}</span>
          </span>
          <a class="btn secondary" href={mailto(r)}>{t('signalement.email')}</a>
          <button class="btn secondary" onclick={() => supprimer(r.id)}>{t('signalement.reglages.supprimer')}</button>
        </div>
      {/each}
    </div>
  {/if}

  <h2>{t('reglages.niveau')}</h2>
  <button class="btn secondary block" onclick={openPlacementTest}>
    {placementFor($profile, getTargetLang()) ? t('reglages.refaireTest') : t('reglages.faireTest')}
  </button>
  <button class="btn secondary block" onclick={() => (priorites = [...($profile?.priorites ?? [])])}>{t('parcours.priorites.bouton')}</button>
  {#if priorites}
    <div class="plein"><Priorites bind:valeur={priorites} onsuite={savePriorites} onfermer={() => (priorites = null)} /></div>
  {/if}

  <p class="muted note center">{t('reglages.version', { version: __APP_VERSION__ })}</p>
</section>

{#if voiceLang}<VoiceSheet lang={voiceLang} onclose={() => (voiceLang = null)} />{/if}
{#if minutesOpen}<MinutesSheet current={minutesNow} onclose={() => (minutesOpen = false)} />{/if}
{#if langOpen}<LangSheet onpick={(c) => { langOpen = false; switchTarget(c) }} onclose={() => (langOpen = false)} />{/if}

<style>
  .sig-ligne { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 0; }
  .sig-ligne .grow { display: flex; flex-direction: column; flex: 1 1 100%; min-width: 0; }
  .sig-ligne .btn { min-height: 44px; font-size: 14px; text-decoration: none; }
  .plein { position: fixed; inset: 0; z-index: 60; overflow: auto; background: var(--bg); }
  section { display: grid; gap: 12px; padding-bottom: 12px; }
  h2 { margin: 20px 0 0; font-size: 1.15rem; font-weight: 700; }
  .group { padding: 4px 16px; display: grid; }
  .group > :global(* + *) { box-shadow: 0 -1px 0 var(--line); }
  .vol select { min-height: 44px; max-width: 50%; background: var(--surface-2); color: var(--text); border: 0; border-radius: 12px; padding: 0 12px; font: inherit; }
  .vol input { width: 45%; min-height: 44px; accent-color: var(--sq-on); appearance: none; -webkit-appearance: none; background: transparent; }
  .vol input::-webkit-slider-runnable-track { height: 8px; border-radius: 4px; background: var(--surface-2); box-shadow: inset 0 0 0 1.5px var(--sq-off); }
  .vol input::-moz-range-track { height: 8px; border-radius: 4px; background: var(--surface-2); box-shadow: inset 0 0 0 1.5px var(--sq-off); }
  .vol input::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; margin-top: -9px; border-radius: 50%; background: var(--sq-on); border: 3px solid #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .35); }
  .vol input::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: var(--sq-on); border: 3px solid #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .35); }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 56px; background: none; border: 0; padding: 0; color: var(--text); text-align: left; cursor: pointer; }
  .lbl { display: flex; flex-direction: column; gap: 2px; }
  .lbl small { font-size: 13px; color: var(--text-2); }
  .val { display: inline-flex; align-items: center; gap: 4px; color: var(--text-2); font-weight: 600; }
  .note { font-size: .875rem; margin: 0; }
  .tint { margin: 0; padding: 12px 14px; border-radius: 18px; background: color-mix(in srgb, var(--accent) 12%, var(--surface)); font-size: .875rem; }
  .tint p { margin: 0 0 10px; }
  .stack { display: grid; gap: 10px; }
  .pair { display: flex; gap: 10px; }
  .pair .btn { flex: 1; }
  .msg { margin: 0; color: var(--ocre); }
  .ok { color: var(--ocre); }
  .center { text-align: center; margin-top: 12px; }
  .link { background: none; border: 0; padding: 0; color: var(--text); text-decoration: underline; cursor: pointer; }
</style>
