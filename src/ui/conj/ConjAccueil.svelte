<script lang="ts">
  // C0 · Conjugaisons (sous le sélecteur de L0). Maquette validée le 2026-12-09.
  import { liveQuery } from 'dexie'
  import { loadConjContext } from '../../db/conj-data'
  import { bossProgress, BOSS_UNLOCK, duePairs, slots, verbOfDay } from '../../engine/conj'
  import { go } from '../router.svelte'
  import { canSpeak, speakRo } from '../speech'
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
      vdjForms: vdj ? slots(vdj, 'prezent').map((s) => s.expected) : [],
      due: duePairs([...c.skills.values()], now),
      boss: bossProgress(c.verbs, c.skills),
      bossVerbs: c.verbs.filter((v) => v.boss).map((v) => v.inf),
      count: c.verbs.length,
    }
  })

  function reviewDue() {
    if (!view?.due.length) return
    conjSession.current = { mode: 'tableau', title: 'À revoir', verbIds: [], tenses: [], length: Math.min(10, view.due.length), pairs: view.due.slice(0, 10) }
    go('apprendre', 'conjugaisons/session')
  }
</script>

{#if view && !view.count}
  <div class="cj-card empty"><p class="muted">Le pack de conjugaisons s'installe…</p></div>
{:else if view}
  {#if view.vdj}
    <div class="cj-card vdj">
      <div class="vdj-top">
        <span class="cj-label">Verbe du jour</span>
        {#if canSpeak()}
          <button class="cj-icon" aria-label="Écouter {view.vdj.inf}" onclick={() => speakRo(view!.vdjForms.join(', '))}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>
          </button>
        {/if}
      </div>
      <a class="vdj-link" href="#/apprendre/conjugaisons/verbe/{encodeURIComponent(view.vdj.id)}">
        <span class="vdj-title"><span lang="ro" class="inf">{view.vdj.inf}</span><span class="muted fr">{view.vdj.fr}</span></span>
        <span lang="ro" class="forms">{view.vdjForms.join(' · ')}</span>
      </a>
    </div>
  {/if}

  <div class="cj-label pad">S'entraîner</div>
  <div class="grid">
    {#each Object.entries(MODES) as [id, m]}
      <button class="tile" onclick={() => (sheet = id as Exclude<ConjMode, 'boss'>)}><span class="t">{m.label}</span><span class="s">{m.sub}</span></button>
    {/each}
    <div class="tile off" aria-disabled="true"><span class="t">Transformer</span><span class="s">changer de temps</span><span class="cj-badge">bientôt</span></div>
    <div class="tile off" aria-disabled="true"><span class="t">Repérer</span><span class="s">l'erreur</span><span class="cj-badge">bientôt</span></div>
  </div>

  <a class="boss" href="#/apprendre/conjugaisons/boss">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z"/></svg>
    <span class="grow">
      <span class="bt">Boss : les irréguliers</span>
      <span lang="ro" class="muted small">{view.bossVerbs.slice(0, 4).join(', ')}… · prêt à {Math.round(BOSS_UNLOCK * 100)} %</span>
    </span>
    <span class="pct">{Math.round(view.boss * 100)} %</span>
  </a>

  <div class="links">
    <a class="cj-card lnk" href="#/apprendre/conjugaisons/verbes">Tous les verbes <span aria-hidden="true">›</span></a>
    <a class="cj-card lnk" href="#/apprendre/conjugaisons/temps/prezent">Temps et modes <span aria-hidden="true">›</span></a>
  </div>

  {#if view.due.length}
    <button class="btn block cj-big cta" onclick={reviewDue}>
      Réviser mes conjugaisons
      <small>{view.due.length} tableau{view.due.length > 1 ? 'x' : ''} à revoir</small>
    </button>
  {:else}
    <!-- Audit UX : un message n'est pas un bouton désactivé. -->
    <p class="rien muted">Rien à revoir aujourd’hui. Les tableaux reviendront au bon moment.</p>
  {/if}
{/if}

{#if sheet}
  <PreparerSheet mode={sheet} onclose={() => (sheet = null)} />
{/if}

<style>
  .empty { margin-top: 14px; padding: 16px; }
  .vdj { margin-top: 14px; padding: 8px 14px 12px; display: flex; flex-direction: column; gap: 4px; }
  .vdj-top { display: flex; align-items: center; justify-content: space-between; }
  .vdj-link { display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: var(--text); }
  .vdj-title { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
  .inf { font-family: var(--font-title); font-size: 26px; font-weight: 700; }
  .fr { font-size: 14px; }
  .forms { font-size: 14px; }
  .pad { padding: 14px 0 6px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
  .tile { display: flex; flex-direction: column; justify-content: center; gap: 2px; min-height: 62px; padding: 8px 10px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; color: var(--text); text-align: left; cursor: pointer; font: inherit; }
  .tile .t { font-size: 14px; font-weight: 700; line-height: 1.2; }
  .tile .s { font-size: 11px; color: var(--text-2); }
  .tile.off { opacity: .55; cursor: default; }
  .tile.off .cj-badge { align-self: flex-start; margin-top: 2px; }
  .boss { margin-top: 8px; display: flex; align-items: center; gap: 12px; padding: 10px 14px; min-height: 44px; background: var(--surface); border: 1px solid var(--ocre); border-radius: 10px; text-decoration: none; color: var(--text); }
  .grow { flex: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .bt { font-size: 15px; font-weight: 700; }
  .small { font-size: 12px; }
  .pct { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .links { margin-top: 8px; display: flex; gap: 8px; }
  .lnk { flex: 1; display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 0 12px; text-decoration: none; color: var(--text); font-size: 14px; font-weight: 600; white-space: nowrap; gap: 6px; }
  .lnk span { color: var(--text-2); font-size: 20px; }
  .cta { margin-top: 16px; }
  .rien { text-align: center; font-size: 14px; margin: 8px 0 0; }
</style>
