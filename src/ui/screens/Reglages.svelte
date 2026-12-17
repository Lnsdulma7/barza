<script lang="ts">
  // Réglages et sauvegarde (audit UX/UI 2026-12-16) : sortis du bas du Profil vers un écran à part,
  // ouvert par la roue dentée du Profil. Contenu et comportements inchangés.
  import { playMotif } from '../sfx'
  import { VIBRATIONS } from '../../engine/sfx-motifs'
  import { liveQuery } from 'dexie'
  import { db, DEFAULT_PROFILE, DEFAULT_SETTINGS, requestPersistence, type Settings } from '../../db/db'
  import { goalXp } from '../../engine/xp'
  import GoalSheet from '../xp/GoalSheet.svelte'
  import { openPlacementTest } from '../onboarding/state.svelte'
  import { exportAll, downloadBackup, importAll } from '../../db/backup-io'
  import { parseBackup, type ParsedBackup } from '../../db/backup'
  import { disableReminders, enableReminders, reminderSupport, showExampleReminder, type ReminderSupport } from '../reminders'
  import Switch from '../kit/Switch.svelte'
  import { CITIES, cityOf } from '../../engine/theme-auto'
  import SubHead from '../progress/SubHead.svelte'

  const settings = liveQuery(() => db.settings.get('me'))
  const profile = liveQuery(() => db.profile.get('me'))
  let goal = $derived(goalXp({ ...DEFAULT_PROFILE, ...($profile ?? {}) }))
  // Objectif choisi avant la v0.11 (en cartes) et jamais revu depuis : on montre la conversion.
  let converted = $derived($profile && !$profile.dailyGoalXp ? $profile.dailyGoal : undefined)
  let goalOpen = $state(false)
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
    if (!day) return 'aucun pour l’instant'
    const [y, m, d] = day.split('-').map(Number)
    return 'le ' + new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  }

  let message = $state('')
  let pending = $state<{ text: string; preview: ParsedBackup['summary'] } | null>(null)

  async function save(patch: Partial<Settings>) {
    await db.settings.put({ ...s, ...patch, id: 'me' })
  }

  async function onExport() {
    downloadBackup(await exportAll(__APP_VERSION__))
    message = 'Sauvegarde exportée.'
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
    downloadBackup(await exportAll(__APP_VERSION__, 'pre-update'))
    const sum = await importAll(pending.text)
    pending = null
    message = `Sauvegarde importée : ${sum.cards} cartes, ${sum.reviews} révisions.`
  }

  async function onPersist() {
    persisted = await requestPersistence()
  }
</script>

<section>
  <SubHead title="Réglages" />

  <div class="card group">
    <button class="row" onclick={() => (goalOpen = true)} aria-haspopup="dialog">
      <span>Objectif du jour</span><span class="val">{goal} XP
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></span>
    </button>
    <Switch label="Sons" checked={s.sounds} onchange={(e) => { const on = e.currentTarget.checked; save({ sounds: on }); if (on) playMotif('juste') }} />
    <Switch label="Musique des mini-jeux" checked={s.music !== false} disabled={!s.sounds} onchange={(e) => save({ music: e.currentTarget.checked })} />
    {#if s.music !== false && s.sounds}
      <label class="row vol"><span>Volume de la musique</span>
        <input type="range" min="5" max="100" step="5" value={Math.round((s.musicVolume ?? 0.35) * 100)} aria-label="Volume de la musique"
          onchange={(e) => save({ musicVolume: Number(e.currentTarget.value) / 100 })} /></label>
    {/if}
    <Switch label="Thème automatique" checked={s.themeAuto === true} onchange={(e) => save({ themeAuto: e.currentTarget.checked })} />
    {#if s.themeAuto}
      <label class="row vol"><span>Ville du soleil</span>
        <select value={cityOf(s.themeCity).id} aria-label="Ville pour le lever et le coucher du soleil" onchange={(e) => save({ themeCity: e.currentTarget.value })}>
          {#each CITIES as c}<option value={c.id}>{c.name}</option>{/each}
        </select></label>
    {/if}
    <Switch label="Vibrations" checked={s.vibrations} onchange={(e) => { const on = e.currentTarget.checked; save({ vibrations: on }); if (on) navigator.vibrate?.(VIBRATIONS.faux) }} />
    <Switch label="Réduire les animations" checked={s.reduceMotion} onchange={(e) => save({ reduceMotion: e.currentTarget.checked })} />
  </div>
  {#if s.themeAuto}<p class="muted note">Ivoire de l'aube au crépuscule du soir, Broderie la nuit, calculés sur ton téléphone (sans réseau). Il remplace le thème porté tant qu'il est activé.</p>{/if}
  <p class="muted note">Prononciation : voix roumaine de ton téléphone. Elle a l'accent du roumain standard, pas l'accent moldave.</p>

  <h2>Rappels</h2>
  <div class="card group">
    <Switch label="Rappels discrets" checked={remindersOn} disabled={remindersBusy || (support !== null && support !== 'ok')}
      onchange={(e) => toggleReminders(e.currentTarget)} />
  </div>
  {#if support === 'pas-installee' || support === 'non-supporte'}
    <p class="tint">Disponible seulement dans l'app Barza installée avec Chrome. Ici, Barza est ouverte dans un onglet (ou un autre navigateur).</p>
  {:else if support === 'bloquees'}
    <p class="tint">Les notifications de Barza sont bloquées. Pour les autoriser : Paramètres Android › Applications › Barza › Notifications.</p>
  {:else if remindersOn}
    <p class="muted note"><strong class="ok">Actifs.</strong> Dernier rappel : {lastShownLabel(s.reminderLastShownDay)}.</p>
    <p class="muted note">
      Chrome décide du moment : parfois un par jour, parfois aucun pendant plusieurs jours. Plus tu ouvres Barza,
      plus Chrome lui laisse de créneaux. Aucun rappel la nuit (22 h – 8 h).
    </p>
    <button class="btn secondary block" onclick={() => showExampleReminder()}>Voir un exemple de rappel</button>
  {:else}
    <p class="muted note">
      Désactivés. Si tu les actives, Chrome choisit lui-même le moment, sans horaire fixe. Au plus un rappel par jour,
      et seulement s'il y a des cartes à revoir et que tu n'as pas encore ouvert Barza ce jour-là.
    </p>
  {/if}

  <h2>Sauvegarde</h2>
  <p class="muted note">Tes données restent sur ce téléphone. Exporte‑les de temps en temps.</p>
  <div class="stack">
    <button class="btn block" onclick={onExport}>Exporter ma sauvegarde</button>
    <label class="btn secondary block">
      Importer une sauvegarde
      <input type="file" accept="application/json,.json" onchange={onFile} hidden />
    </label>
  </div>
  {#if pending}
    <div class="tint">
      <p>
        Sauvegarde du {new Date(pending.preview.exportedAt).toLocaleDateString('fr-FR')} :
        {pending.preview.cards} cartes, {pending.preview.reviews} révisions, {pending.preview.xp} XP.
        Elle remplacera ta progression actuelle (exportée juste avant, par sécurité).
      </p>
      <div class="pair">
        <button class="btn" onclick={confirmImport}>Remplacer</button>
        <button class="btn secondary" onclick={() => (pending = null)}>Annuler</button>
      </div>
    </div>
  {/if}
  {#if message}<p class="msg" role="status">{message}</p>{/if}
  <p class="muted note">
    Stockage protégé :
    {#if persisted === null}inconnu{:else if persisted}oui{:else}non · <button class="link" onclick={onPersist}>le demander</button>{/if}
  </p>

  <h2>Niveau</h2>
  <button class="btn secondary block" onclick={openPlacementTest}>
    {$profile?.placement ? 'Refaire le test de positionnement' : 'Faire le test de positionnement'}
  </button>

  <p class="muted note center">Barza {__APP_VERSION__}</p>
</section>

{#if goalOpen}<GoalSheet current={goal} {converted} onclose={() => (goalOpen = false)} />{/if}

<style>
  section { display: grid; gap: 12px; padding-bottom: 12px; }
  h2 { margin: 20px 0 0; font-size: 1.15rem; font-weight: 700; }
  .group { padding: 4px 16px; display: grid; }
  .group > :global(* + *) { box-shadow: 0 -1px 0 var(--line); }
  .vol select { min-height: 44px; max-width: 50%; background: var(--surface-2); color: var(--text); border: 0; border-radius: 12px; padding: 0 12px; font: inherit; }
  .vol input { width: 45%; min-height: 44px; accent-color: var(--accent, #D9A441); }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 56px; background: none; border: 0; padding: 0; color: var(--text); text-align: left; cursor: pointer; }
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
