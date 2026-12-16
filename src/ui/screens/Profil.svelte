<script lang="ts">
  import { playMotif } from '../sfx'
  import { VIBRATIONS } from '../../engine/sfx-motifs'
  import { liveQuery } from 'dexie'
  import { db, DEFAULT_PROFILE, DEFAULT_SETTINGS, requestPersistence, type Settings } from '../../db/db'
  import { goalXp } from '../../engine/xp'
  import GoalSheet from '../xp/GoalSheet.svelte'
  import { GIVRE, xpLive } from '../xp/store'
  import { openPlacementTest } from '../onboarding/state.svelte'
  import { exportAll, downloadBackup, importAll } from '../../db/backup-io'
  import { parseBackup, type ParsedBackup } from '../../db/backup'
  import { onMount } from 'svelte'
  import { disableReminders, enableReminders, reminderSupport, showExampleReminder, type ReminderSupport } from '../reminders'
  import { CANDO_GOALS, loadProgressContext, syncCanDo } from '../../db/progress-data'
  import { groupErrors, levelProgress, pct, periodStart, retention, retentionCounts, wordsSeen, cardsByState } from '../../engine/progress'
  import { palierLabel } from '../../engine/rank'
  import { ALLIES, STAGES } from '../../db/journey-data'
  import { journeyLive } from '../voyage/store'
  import { heartsLive, hhmm, objetIcon } from '../coeurs/store'
  import BoutiqueVestiaire from '../boutique/BoutiqueVestiaire.svelte'
  import Icone from '../boutique/Icone.svelte'
  import PixIco from '../progress/PixIco.svelte'
  import { lookLive as look } from '../look'
  import { allySprite } from '../voyage/assets'
  import Cigogne from '../Cigogne.svelte'
  import Leu from '../lei/Leu.svelte'
  import LeiBareme from '../lei/LeiBareme.svelte'
  import { leiBalance, syncLeiBonuses } from '../../db/lei-data'
  import InfoSheet from '../progress/InfoSheet.svelte'
  import { openSeenWords } from '../cards-filter.svelte'

  let retentionOpen = $state(false)

  const journey = journeyLive()
  // M0 · Profil (maquette M0-rang, lot 9) : rang à paliers, étape, chiffres clés et entrées vers M1 (statistiques), M2 (objectifs CECR), M3 (erreurs).
  const progress = liveQuery(() => loadProgressContext())
  onMount(() => { syncCanDo(); syncLeiBonuses() })
  // Lei (v0.12.7) : solde, titre porté ; boutique et vestiaire (v0.12.7).
  const lei = liveQuery(() => leiBalance())
  let leiOpen = $state(false)
  let hub = $derived.by(() => {
    const c = $progress
    if (!c) return null
    const now = new Date()
    const lvl = c.profile.placement?.level?.slice(0, 2)
    const level = (lvl === 'B2' || lvl === 'C1' ? lvl : 'B1') as 'B1' | 'B2' | 'C1'
    const thirty = periodStart('30j', now)
    return {
      seen: wordsSeen(c.cards, c.liveItems),
      mastered: cardsByState(c.cards, c.liveItems, now).maitrisees,
      retention: retention(c.log, thirty),
      ret: retentionCounts(c.log, thirty),
      level,
      cando: levelProgress(CANDO_GOALS, c.canDo, level),
      errorPoints: groupErrors(c.attempts, c.items, thirty).length,
    }
  })

  const settings = liveQuery(() => db.settings.get('me'))
  const profile = liveQuery(() => db.profile.get('me'))
  let goal = $derived(goalXp({ ...DEFAULT_PROFILE, ...($profile ?? {}) }))
  // Objectif choisi avant la v0.11 (en cartes) et jamais revu depuis : on montre la conversion.
  let converted = $derived($profile && !$profile.dailyGoalXp ? $profile.dailyGoal : undefined)
  let goalOpen = $state(false)
  const xp = xpLive()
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

{#snippet chevron()}
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
{/snippet}

<section>
  <a class="back" href="#/accueil"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Accueil</a>

  <!-- Profil repensé (maquette P du lot 20, VALIDÉE le 2026-12-12) : Barza et le titre en tête, grandes tuiles,
       Boutique et Vestiaire illustrés, progression en grille, réglages en bas. -->
  <div class="ph">
    <div class="cadre-p" class:cadre-brode={$look.cadre === 'brode'} class:cadre-dore={$look.cadre === 'dore'} class:cadre-vigne={$look.cadre === 'vigne'}><Cigogne humeur="fiere" taille={120} touchable /></div>
    <h1>Léo</h1>
    {#if $profile?.look?.titre}<span class="tit" lang="ro">« {$profile.look.titre} »</span>{/if}
    {#if $journey}
      <span class="label">Rang · {palierLabel($journey.palier)}</span>
      {#if $journey.next}
        {@const n = $journey.next}
        <span class="bar" aria-hidden="true"><span style:width="{Math.round(n.ratio * 100)}%"></span></span>
        <span class="muted small13">Prochain palier : {n.canDo ? `${n.canDo.needed} « je peux » ${n.canDo.level} et ` : ''}{n.xp.needed.toLocaleString('fr-FR')} XP</span>
      {:else}
        <span class="muted small13">Dernier palier atteint</span>
      {/if}
    {/if}
  </div>

  {#if $xp}
    <div class="big3">
      <div><b>{$xp.total.toLocaleString('fr-FR')}</b><span>XP</span></div>
      <a href="#/profil/calendrier" aria-label="Série de {$xp.streak.streak} jours, record {$xp.streak.record} : ouvrir le calendrier"><b>{$xp.streak.streak} j</b><span>série · record {$xp.streak.record}</span></a>
      <div><b style:color={GIVRE}>{($xp.streak.freezes + $xp.streak.boughtLeft)}</b><span>gel{($xp.streak.freezes + $xp.streak.boughtLeft) > 1 ? 's' : ''}</span></div>
    </div>
  {/if}
  {#if hub}
    <div class="big3 near">
      {#if $journey}<a href="#/accueil/voyage"><b class="b-name">{$journey.journey.stage.name}</b><span>étape {$journey.journey.index + 1} sur {STAGES.length}</span></a>{/if}
      <a href="#/reviser/cartes" onclick={openSeenWords} aria-label="{hub.seen} mots vus : voir la liste"><b>{hub.seen}</b><span>mots vus</span></a>
      <button onclick={() => (retentionOpen = true)} aria-haspopup="dialog"><b>{pct(hub.retention)}</b><span>rétention</span></button>
    </div>
  {/if}

  <div class="sec-h">
    <span class="label">Tes lei</span>
    <button class="lei" onclick={() => (leiOpen = true)} aria-label="{($lei ?? 0)} lei : comment en gagner"><Leu size={22} /><b>{($lei ?? 0).toLocaleString('fr-FR')} lei</b><span class="muted small13">?</span></button>
  </div>
  {#if leiOpen}<LeiBareme onclose={() => (leiOpen = false)} />{/if}
  <BoutiqueVestiaire big />

  <span class="label sec-l">Ta progression</span>
  <nav class="grid2" aria-label="Progression">
    <a href="#/profil/stats"><span class="gi"><PixIco name="stats" /></span><b>Statistiques</b><span>Révisions, rétention, mots par état</span></a>
    <a href="#/profil/cecr"><span class="gi"><Icone objet={{ icone: 'titre' }} size={26} /></span><b>Objectifs CECR</b><span>{hub ? `${hub.cando.done} sur ${hub.cando.total} « je peux » en ${hub.level}` : 'Ce que je sais faire'}</span></a>
    <a href="#/profil/erreurs"><span class="gi"><PixIco name="err" /></span><b>Journal d’erreurs</b><span>{hub ? (hub.errorPoints ? `${hub.errorPoints} point${hub.errorPoints > 1 ? 's' : ''} à retravailler` : 'Rien à retravailler sur 30 jours') : 'Erreurs, par point'}</span></a>
    <a href="#/profil/succes"><span class="gi"><PixIco name="med" /></span><b>Succès</b><span>Badges brodés, bronze, argent, or</span></a>
    <a href="#/profil/records"><span class="gi"><PixIco name="rec" /></span><b>Mes records</b><span>Ton fantôme, par exercice</span></a>
    <a href="#/profil/carnet"><span class="gi"><img class="px" src={allySprite('bunica')} alt="" width="26" height="28" /></span><b>Carnet de famille</b><span>{$journey ? `${$journey.met.length} allié${$journey.met.length > 1 ? 's' : ''} sur ${ALLIES.size}` : 'Les gens rencontrés en route'}</span></a>
    <a href="#/profil/fetes"><span class="gi"><Icone objet={{ icone: 'martisor' }} size={26} /></span><b>Fêtes</b><span>Calendrier et souvenirs</span></a>
    <a href="#/profil/coeurs"><span class="gi"><img class="px" src={objetIcon('coeur')} alt="" width="24" height="24" /></span><b>Cœurs et objets</b><span>{$heartsLive ? `${$heartsLive.count} cœur${$heartsLive.count > 1 ? 's' : ''} sur 5${$heartsLive.nextAt ? ` · +1 à ${hhmm($heartsLive.nextAt)}` : ''}` : 'Ton sac'}</span></a>
  </nav>

  <span class="label sec-l">Réglages et sauvegarde</span>
  <button class="btn secondary block" onclick={openPlacementTest}>
    {$profile?.placement ? 'Refaire le test de positionnement' : 'Faire le test de positionnement'}
  </button>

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
    <h2>Rappels</h2>
    <label class="toggle"><span>Rappels discrets</span>
      <input type="checkbox" checked={remindersOn} disabled={remindersBusy || (support !== null && support !== 'ok')}
        onchange={(e) => toggleReminders(e.currentTarget)} />
    </label>
    {#if support === 'pas-installee' || support === 'non-supporte'}
      <p class="warn">Disponible seulement dans l'app Barza installée avec Chrome. Ici, Barza est ouverte dans un onglet (ou un autre navigateur).</p>
    {:else if support === 'bloquees'}
      <p class="warn">Les notifications de Barza sont bloquées. Pour les autoriser : Paramètres Android › Applications › Barza › Notifications.</p>
    {:else if remindersOn}
      <p class="muted small"><strong class="ok">Actifs.</strong> Dernier rappel : {lastShownLabel(s.reminderLastShownDay)}.</p>
      <p class="muted small">
        Chrome décide du moment : parfois un par jour, parfois aucun pendant plusieurs jours. Plus tu ouvres Barza,
        plus Chrome lui laisse de créneaux. Aucun rappel la nuit (22 h – 8 h).
      </p>
      <button class="btn secondary wide" onclick={() => showExampleReminder()}>Voir un exemple de rappel</button>
    {:else}
      <p class="muted small">
        Désactivés. Si tu les actives, Chrome choisit lui-même le moment, sans horaire fixe. Au plus un rappel par jour,
        et seulement s'il y a des cartes à revoir et que tu n'as pas encore ouvert Barza ce jour-là.
      </p>
    {/if}
  </div>

  <div class="card">
    <h2>Réglages</h2>
    <div class="toggle"><span>Objectif du jour</span>
      <button class="goal-btn" onclick={() => (goalOpen = true)}>{goal} XP ›</button>
    </div>
    <label class="toggle"><span>Sons</span><input type="checkbox" checked={s.sounds} onchange={(e) => { save({ sounds: e.currentTarget.checked }); if (e.currentTarget.checked) playMotif('juste') }} /></label>
    <label class="toggle"><span>Vibrations</span><input type="checkbox" checked={s.vibrations} onchange={(e) => { save({ vibrations: e.currentTarget.checked }); if (e.currentTarget.checked) navigator.vibrate?.(VIBRATIONS.faux) }} /></label>
    <label class="toggle"><span>Réduire les animations</span><input type="checkbox" checked={s.reduceMotion} onchange={(e) => save({ reduceMotion: e.currentTarget.checked })} /></label>
    <p class="muted small">
      Prononciation : voix roumaine de ton téléphone. Elle a l'accent du roumain standard, pas l'accent moldave.
    </p>
  </div>

  <p class="muted small center">Barza {__APP_VERSION__}</p>
</section>

{#if goalOpen}<GoalSheet current={goal} {converted} onclose={() => (goalOpen = false)} />{/if}

<style>
  section { display: grid; gap: 16px; padding-bottom: 12px; }
  .back { display: inline-flex; align-items: center; gap: 6px; color: var(--text-2); font-size: 14px; text-decoration: none; min-height: 44px; justify-self: start; }
  .ph { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  .cadre-p { padding: 6px 14px 0; border-radius: 22px; border: 3px solid transparent; }
  .ph h1 { margin: 0; font-size: 30px; }
  .ph .bar { width: 100%; height: 8px; margin-top: 2px; }
  .tit { font-family: var(--font-title); color: var(--ocre); font-size: 16px; }
  .small13 { font-size: 13px; }
  .big3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 18px; }
  .big3.near { margin-top: -4px; }
  .big3 > * { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 14px 6px; display: flex; flex-direction: column; align-items: center; gap: 2px; color: var(--text); text-decoration: none; font: inherit; cursor: pointer; text-align: center; }
  .big3 > div { cursor: default; }
  .big3 b { font-family: var(--font-title); font-size: 24px; }
  .big3 .b-name { font-size: 19px; }
  .big3 span { font-size: 12px; color: var(--text-2); }
  .sec-h { display: flex; align-items: center; justify-content: space-between; margin-top: 22px; }
  .sec-l { margin-top: 26px; }
  .lei { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; background: none; border: 0; color: var(--ocre); font: inherit; cursor: pointer; }
  .lei b { font-size: 17px; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .grid2 a { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 16px 14px; min-height: 124px; display: flex; flex-direction: column; gap: 6px; color: var(--text); text-decoration: none; }
  .grid2 b { font-size: 16px; }
  .grid2 a > span:last-child { font-size: 12.5px; color: var(--text-2); line-height: 1.35; }
  .gi { width: 42px; height: 42px; border-radius: 12px; background: var(--surface-2); display: grid; place-items: center; }
  .px { image-rendering: pixelated; }
  .stack { display: grid; gap: 8px; }
  .row { display: flex; gap: 8px; }
  .row .btn { flex: 1; }
  .confirm { margin-top: 12px; padding: 12px; border-radius: var(--radius-s); background: var(--surface-2); }
  .msg { margin: 12px 0 0; color: var(--ocre); }
  .small { font-size: .875rem; margin: 12px 0 0; }
  .center { text-align: center; }
  .toggle { display: flex; justify-content: space-between; align-items: center; min-height: 48px; border-bottom: 1px solid var(--line); }
  .toggle input { width: 24px; height: 24px; accent-color: var(--accent-btn); }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .goal-btn { min-height: 44px; background: var(--surface-2); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0 12px; color: var(--text); font-weight: 600; cursor: pointer; }
  .bar { height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .warn { margin: 12px 0 0; padding: 8px 10px; border-left: 3px solid var(--accent); background: var(--surface-2); border-radius: 8px; font-size: .875rem; }
  .ok { color: var(--ocre); }
  .wide { width: 100%; margin-top: 12px; }
  .link { background: none; border: 0; padding: 0; color: var(--ocre); text-decoration: underline; cursor: pointer; }
</style>
