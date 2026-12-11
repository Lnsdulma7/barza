<script lang="ts">
  // S3 · Note de fin d'exercice D → S+ et lei gagnés (maquettes S3-note et S3-note-lent, lot 12, validées).
  // Les lei sont crédités une seule fois par session (clé = début de la session), voir db/lei-data.ts.
  import { liveQuery } from 'dexie'
  import { onMount } from 'svelte'
  import { db, DEFAULT_SETTINGS } from '../../db/db'
  import { settleSession, type SessionLei } from '../../db/lei-data'
  import type { Grade } from '../../engine/lei'
  import LeiBareme from './LeiBareme.svelte'
  import Leu from './Leu.svelte'
  import TasDePieces from './TasDePieces.svelte'
  import DuelFin from '../succes/DuelFin.svelte'
  import BadgesFin from '../succes/BadgesFin.svelte'
  import { syncSucces } from '../../db/succes-data'
  import type { Badge } from '../../engine/succes'

  let { since, cap }: { since: Date; cap?: Grade } = $props()
  let res = $state<SessionLei | undefined>()
  let showBareme = $state(false)
  let badges = $state<Badge[]>([])
  const settings = liveQuery(() => db.settings.get('me'))
  let reduce = $derived({ ...DEFAULT_SETTINGS, ...($settings ?? {}) }.reduceMotion)
  onMount(async () => {
    res = await settleSession(since, undefined, undefined, cap)
    // v0.15 : succès débloqués par cette séance (badge, lei, accessoire d'exploit).
    badges = await syncSucces()
  })

  const COL: Record<Grade, string> = { D: '#8c7e72', C: '#b07a4a', B: '#d9c29a', A: 'var(--ocre)', S: 'var(--accent)', 'S+': 'var(--accent)' }
  const secs = (ms?: number) => (ms === undefined ? '' : `${(ms / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} s`)
  let g = $derived(res?.grade)
  let rhythmSub = $derived.by(() => {
    if (!g) return ''
    if (g.untimed) return 'Pas de chrono ici : 10 points d’office'
    const base = `${secs(g.avgMs)} par bonne réponse (cible ${secs(g.avgTargetMs)})`
    return g.rhythm === 0 ? `${base} : pas de bonus, aucune pénalité` : `${base} · l’audio ne compte pas`
  })
</script>

{#if res && g}
  <div class="card note">
    <div class="top">
      <div class="stamp" role="img" aria-label="Note {g.grade}" style:--c={COL[g.grade]}>
        <svg width="88" height="88" viewBox="0 0 104 104" aria-hidden="true">
          <circle cx="52" cy="52" r="47" fill="var(--surface)" stroke="var(--c)" stroke-width="4" />
          <circle cx="52" cy="52" r="39" fill="none" stroke="var(--c)" stroke-width="2" stroke-dasharray="4 4" />
          {#if g.grade === 'S+'}<path d="M52 4l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L43 11l6-1z" fill="var(--ocre)" />{/if}
        </svg>
        <span class:plus={g.grade === 'S+'}>{g.grade}</span>
      </div>
      <div class="sum">
        <span class="label">Note</span>
        <span class="score">Score {g.score} sur 100</span>
        <span class="muted s12">{g.n - g.faults} sur {g.n}{g.faults === 0 ? ' · sans faute' : ''}</span>
      </div>
    </div>
    <div class="part">
      <div class="ph"><span>Précision</span><b>{Math.round(g.precision)} / 80</b></div>
      <div class="meter" aria-hidden="true"><div style:width="{g.precision / 80 * 100}%"></div></div>
    </div>
    <div class="part">
      <div class="ph"><span>Rythme</span><b>{Math.round(g.rhythm)} / 10</b></div>
      <div class="meter" aria-hidden="true"><div style:width="{g.rhythm * 10}%"></div></div>
      <span class="muted s12">{rhythmSub}</span>
    </div>
    <div class="part">
      <div class="ph"><span>Rattrapage</span><b>{g.catchUp} / 10</b></div>
      <div class="meter ok" aria-hidden="true"><div style:width="{g.catchUp * 10}%"></div></div>
      <span class="muted s12">{g.catchUpCount ? `${g.catchUpCount} élément${g.catchUpCount > 1 ? 's' : ''} déjà raté${g.catchUpCount > 1 ? 's' : ''} réussi${g.catchUpCount > 1 ? 's' : ''} du premier coup` : 'Aucune ancienne erreur rattrapée dans cette série'}</span>
    </div>
  </div>

  <div class="gain">
    <TasDePieces lei={res.total} {reduce} />
    <div class="gtxt">
      <span class="label">Gagné</span>
      <span class="big">+{res.total} <Leu size={26} label="lei" /></span>
      <span class="muted s12">{g.grade} · {g.n} question{g.n > 1 ? 's' : ''} : {res.lei}</span>
      {#each res.gains as x}<span class="muted s12">{x.label} : +{x.amount}</span>{/each}
    </div>
  </div>
  <button class="link" onclick={() => (showBareme = true)}>Comment gagner des lei →</button>
  {#if res.ghost}<DuelFin duel={res.ghost} score={g.score} record={res.record} />{/if}
  {#if badges.length}<BadgesFin {badges} />{/if}
  {#if showBareme}<LeiBareme onclose={() => (showBareme = false)} />{/if}
{/if}

<style>
  .note { padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
  .top { display: flex; align-items: center; gap: 14px; margin-bottom: 4px; }
  .stamp { position: relative; width: 88px; height: 88px; flex: none; transform: rotate(-8deg); }
  .stamp svg { position: absolute; inset: 0; }
  .stamp span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: var(--font-title); font-size: 40px; font-weight: 700; color: var(--c); }
  .stamp span.plus { font-size: 34px; }
  .sum { display: flex; flex-direction: column; gap: 3px; }
  .score { font-size: 17px; font-weight: 700; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .part { display: flex; flex-direction: column; gap: 4px; padding: 5px 0; }
  .ph { display: flex; justify-content: space-between; font-size: 14px; }
  .meter { height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .meter div { height: 100%; background: var(--ocre); }
  .meter.ok div { background: var(--juste, #8fc489); }
  .s12 { font-size: 12px; }
  .gain { display: flex; align-items: flex-end; gap: 10px; }
  .gtxt { flex: 1; display: flex; flex-direction: column; gap: 4px; padding-bottom: 6px; min-width: 0; }
  .big { font-family: var(--font-title); font-size: 30px; font-weight: 700; color: var(--ocre); display: flex; align-items: center; gap: 6px; }
  .link { align-self: flex-start; min-height: 44px; background: none; border: 0; padding: 0; color: var(--ocre); font-size: 14px; font-weight: 600; cursor: pointer; }
</style>
