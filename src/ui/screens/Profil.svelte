<script lang="ts">
  import { liveQuery } from 'dexie'
  import { db, DEFAULT_PROFILE, DEFAULT_SETTINGS, requestPersistence, type Settings } from '../../db/db'
  import { saveDailyGoal } from '../../db/onboarding'
  import { GOAL_CHOICES } from '../../engine/placement'
  import { openPlacementTest } from '../onboarding/state.svelte'
  import { exportAll, downloadBackup, importAll } from '../../db/backup-io'
  import { parseBackup, type ParsedBackup } from '../../db/backup'

  const settings = liveQuery(() => db.settings.get('me'))
  const profile = liveQuery(() => db.profile.get('me'))
  let goal = $derived($profile?.dailyGoal ?? DEFAULT_PROFILE.dailyGoal)
  let s = $derived<Settings>({ ...DEFAULT_SETTINGS, ...($settings ?? {}) })

  let persisted = $state<boolean | null>(null)
  navigator.storage?.persisted?.().then((p) => (persisted = p))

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
  <h1>Profil</h1>

  <div class="card">
    <h2>Progression</h2>
    {#if $profile?.placement}
      <p>
        Niveau estimé : <b>{$profile.placement.label ?? $profile.placement.level}</b>
        <span class="muted">· test du {new Date($profile.placement.at).toLocaleDateString('fr-FR')}</span>
      </p>
    {/if}
    <button class="btn secondary block" onclick={openPlacementTest}>
      {$profile?.placement ? 'Refaire le test de positionnement' : 'Faire le test de positionnement'}
    </button>
    <p class="muted small">Statistiques, journal d'erreurs, checklist CECR et voyage à travers la Moldavie : bientôt.</p>
  </div>

  <div class="card">
    <h2>Sauvegarde</h2>
    <p class="muted">Tes données restent sur ce téléphone. Exporte-les de temps en temps.</p>
    <div class="stack">
      <button class="btn block" onclick={onExport}>Exporter ma sauvegarde</button>
      <label class="btn secondary block">
        Importer une sauvegarde
        <input type="file" accept="application/json,.json" onchange={onFile} hidden />
      </label>
    </div>
    {#if pending}
      <div class="confirm">
        <p>
          Sauvegarde du {new Date(pending.preview.exportedAt).toLocaleDateString('fr-FR')} :
          {pending.preview.cards} cartes, {pending.preview.reviews} révisions, {pending.preview.xp} XP.
          Elle remplacera ta progression actuelle (exportée juste avant, par sécurité).
        </p>
        <div class="row">
          <button class="btn" onclick={confirmImport}>Remplacer</button>
          <button class="btn secondary" onclick={() => (pending = null)}>Annuler</button>
        </div>
      </div>
    {/if}
    {#if message}<p class="msg" role="status">{message}</p>{/if}
    <p class="muted small">
      Stockage protégé :
      {#if persisted === null}inconnu{:else if persisted}oui{:else}non · <button class="link" onclick={onPersist}>le demander</button>{/if}
    </p>
  </div>

  <div class="card">
    <h2>Réglages</h2>
    <label class="toggle"><span>Objectif du jour</span>
      <select value={goal} onchange={(e) => saveDailyGoal(Number(e.currentTarget.value))}>
        {#each [...new Set([...GOAL_CHOICES, goal])].sort((a, b) => a - b) as g}<option value={g}>{g} cartes</option>{/each}
      </select>
    </label>
    <label class="toggle"><span>Sons</span><input type="checkbox" checked={s.sounds} onchange={(e) => save({ sounds: e.currentTarget.checked })} /></label>
    <label class="toggle"><span>Vibrations</span><input type="checkbox" checked={s.vibrations} onchange={(e) => save({ vibrations: e.currentTarget.checked })} /></label>
    <label class="toggle"><span>Réduire les animations</span><input type="checkbox" checked={s.reduceMotion} onchange={(e) => save({ reduceMotion: e.currentTarget.checked })} /></label>
    <p class="muted small">
      Prononciation : voix roumaine de ton téléphone. Elle a l'accent du roumain standard, pas l'accent moldave.
    </p>
  </div>

  <p class="muted small center">Barza {__APP_VERSION__}</p>
</section>

<style>
  section { display: grid; gap: 16px; }
  .stack { display: grid; gap: 8px; }
  .row { display: flex; gap: 8px; }
  .row .btn { flex: 1; }
  .confirm { margin-top: 12px; padding: 12px; border-radius: var(--radius-s); background: var(--surface-2); }
  .msg { margin: 12px 0 0; color: var(--ocre); }
  .small { font-size: .875rem; margin: 12px 0 0; }
  .center { text-align: center; }
  .toggle { display: flex; justify-content: space-between; align-items: center; min-height: 48px; border-bottom: 1px solid var(--line); }
  .toggle input { width: 24px; height: 24px; accent-color: var(--accent-btn); }
  .toggle select { min-height: 40px; background: var(--surface-2); color: var(--text); border: 1px solid var(--line); border-radius: 8px; padding: 0 8px; font: inherit; }
  .link { background: none; border: 0; padding: 0; color: var(--ocre); text-decoration: underline; cursor: pointer; }
</style>
