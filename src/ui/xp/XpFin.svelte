<script lang="ts">
  // S3 · Fin de session, partie XP (maquette validée, lot 8) : XP détaillée, objectif du jour, série.
  // Commune aux révisions, quiz, leçons et conjugaisons. `since` : début de la session.
  import { celebrationsFor } from '../../engine/celebration'
  import { dayKey, summarizeSession } from '../../engine/xp'
  import { degelAJouer, type DegelVariante } from '../../engine/degel'
  import { loadDegel, markDegel } from '../../db/degel-data'
  import Celebration from '../celebration/Celebration.svelte'
  import Degel from '../gel/Degel.svelte'
  import Bareme from './Bareme.svelte'
  import NoteFin from '../lei/NoteFin.svelte'
  import { CATEGORY_LABEL, xpLive } from './store'

  let { since, cap }: { since: Date; cap?: import('../../engine/lei').Grade } = $props()
  const xp = xpLive()
  let showBareme = $state(false)
  let sum = $derived($xp ? summarizeSession($xp.todayAwards, since) : undefined)
  let bonus = $derived(($xp?.todayBonuses ?? []).filter((b) => b.at.getTime() >= since.getTime()).reduce((n, b) => n + b.amount, 0))
  let pct = $derived($xp ? Math.min(1, $xp.today / $xp.goal) : 0)

  // Pages de célébration (v0.28) : une fois par jour et par page, à la séance qui franchit les 100 XP (série) ou l'objectif.
  let celeb = $state<{ serie: boolean; objectif: boolean; before: number } | undefined>()
  let degel = $state<{ variante: DegelVariante; jours: number; streak: number } | undefined>()
  let decided = false
  $effect(() => {
    if (decided || !$xp || !sum) return
    decided = true
    const before = Math.max(0, $xp.today - sum.total - bonus)
    const c = celebrationsFor(before, $xp.today, $xp.goal)
    const day = dayKey(new Date())
    const seen = (k: string) => { try { return localStorage.getItem(`barza.celeb.${day}.${k}`) === '1' } catch { return false } }
    const mark = (k: string) => { try { localStorage.setItem(`barza.celeb.${day}.${k}`, '1') } catch { /* stockage indisponible */ } }
    const serie = c.serie && !seen('serie')
    const objectif = c.objectif && !seen('objectif')
    if (serie) mark('serie')
    if (objectif) mark('objectif')
    if (!(serie || objectif)) return
    const streak = $xp.streak
    void (async () => {
      // Dégel (v0.41) : la série vient d'être validée après un gel, la glace se brise juste avant « La flamme ».
      if (serie && streak.yesterday === 'gel') {
        try {
          const d = await loadDegel(day)
          const jours = degelAJouer(streak, true, d.dejaJoue)
          if (jours) { degel = { variante: d.variante, jours, streak: streak.streak }; await markDegel(day) }
        } catch (err) { console.error('Dégel : lecture impossible', err) }
      }
      celeb = { serie, objectif, before }
    })()
  })
</script>

{#if degel}<Degel variante={degel.variante} jours={degel.jours} streak={degel.streak} onclose={() => (degel = undefined)} />{:else if celeb}<Celebration serie={celeb.serie} objectif={celeb.objectif} before={celeb.before} onclose={() => (celeb = undefined)} />{/if}

<NoteFin {since} {cap} />

{#if $xp && sum}
  <div class="card xp">
    <span class="label">XP gagnée</span>
    {#each sum.lines as l}
      <div class="line"><span class="muted">{CATEGORY_LABEL[l.category]} ({l.count})</span><span class="v">+{l.xp}</span></div>
    {/each}
    {#if bonus}<div class="line"><span class="muted">Rappel de leçon réussi</span><span class="v">+{bonus}</span></div>{/if}
    {#if sum.comboXp}<div class="line"><span class="muted">Bonus de combo</span><span class="v">+{sum.comboXp}</span></div>{/if}
    {#if sum.boostXp}<div class="line"><span class="muted">Bonus piment</span><span class="v">+{sum.boostXp}</span></div>{/if}
    {#if sum.reduced.count}
      <div class="line"><span class="muted">XP réduite : déjà vus aujourd’hui ou maîtrisés ({sum.reduced.count})</span><span class="v dim">+{sum.reduced.xp}</span></div>
    {/if}
    {#if sum.errors}
      <div class="line"><span class="muted">Erreurs ({sum.errors})</span><span class="v dim">0</span></div>
    {/if}
    <div class="sep"></div>
    <div class="total"><span class="bold">Total</span><span class="big">+{sum.total + bonus} XP</span></div>
  </div>

  <div class="tiles">
    <div class="card tile">
      <span class="muted s12">Objectif du jour</span>
      <span class="bold">{$xp.today} / {$xp.goal} XP</span>
      <div class="meter" role="progressbar" aria-label="Objectif du jour" aria-valuemin="0" aria-valuemax={$xp.goal} aria-valuenow={Math.min($xp.today, $xp.goal)}><div style:width="{pct * 100}%"></div></div>
    </div>
    <div class="card tile">
      <span class="muted s12">Série</span>
      <span class="bold streak">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--flamme)" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/><path fill="var(--flamme-coeur)" d="M12 11c.6 2 3 3 3 6a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-2-.6-3 0-4.5z"/></svg>
        {$xp.streak.streak} jour{$xp.streak.streak > 1 ? 's' : ''}
      </span>
      <span class="muted s12">{$xp.streak.todayValidated ? 'validée aujourd’hui' : `encore ${Math.max(0, 100 - $xp.today)} XP pour la valider`}</span>
    </div>
  </div>
  <button class="link" onclick={() => (showBareme = true)}>Comment l’XP est calculée →</button>
  {#if showBareme}<Bareme onclose={() => (showBareme = false)} />{/if}
{/if}

<style>
  .xp { padding: 12px 14px; display: flex; flex-direction: column; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); margin-bottom: 2px; }
  .line { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 14px; padding: 4px 0; }
  .v { font-weight: 600; white-space: nowrap; }
  .v.dim { color: var(--text-2); }
  .sep { height: 1px; background: var(--line); margin: 6px 0; }
  .total { display: flex; justify-content: space-between; align-items: baseline; }
  .big { font-family: var(--font-title); font-size: 26px; font-weight: 700; color: var(--ocre); }
  .bold { font-weight: 700; }
  .s12 { font-size: 12px; }
  .tiles { display: flex; gap: 10px; }
  .tile { flex: 1; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .streak { display: flex; align-items: center; gap: 4px; }
  .meter { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .meter div { height: 100%; background: var(--accent); }
  .link { align-self: flex-start; min-height: 44px; background: none; border: 0; padding: 0; color: var(--text); font-size: 14px; font-weight: 600; cursor: pointer; }
</style>
