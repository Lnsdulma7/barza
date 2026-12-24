<script lang="ts">
  // Barre des temps de la session du jour (jeu, scène, comprendre, construire, parler, bilan ; Storklang v3) : le segment en cours se remplit.
  import { summarizeSession } from '../../engine/xp'
  import { xpLive } from '../xp/store'
  import { jourSince } from './jourSince'
  import { ORAL_OUVERT } from '../../engine/offre'
  import { t } from '../../i18n'
  const xp = xpLive()
  const since = jourSince()
  // XP gagnée depuis le début de la session (bonus de rappel inclus), mise à jour à chaque réponse.
  let gain = $derived($xp ? summarizeSession($xp.todayAwards, since).total + ($xp.todayBonuses ?? []).filter((b) => b.at.getTime() >= since.getTime()).reduce((n, b) => n + b.amount, 0) : 0)
  let pop = $state(false)
  let last = 0
  $effect(() => { if (gain > last) { pop = false; requestAnimationFrame(() => (pop = true)) } last = gain })
  let { phase, n = 0, total = 0, name, onquit }: { phase: 0 | 1 | 2 | 3 | 4 | 5; n?: number; total?: number; /** Libellé affiché à la place de celui du segment (cartes retournées, qui partagent le segment « Bilan »). */ name?: string; onquit: () => void } = $props()
  let names = $derived([t('stepper.jeu'), t('stepper.scene'), t('stepper.comprendre'), t('stepper.construire'), t('stepper.parler'), t('stepper.bilan')])
  const FLEX = [3, 2, 2, 3, 2, 2]
  // Le temps 4 (« Parler ») garde son numéro mais n'a pas de segment quand l'oral est fermé.
  const TEMPS = [0, 1, 2, 3, 4, 5].filter((i) => i !== 4 || ORAL_OUVERT)
  const fill = (i: number) => (i < phase ? 100 : i === phase ? (total ? Math.min(100, (n / total) * 100) : phase === 5 ? 100 : 0) : 0)
</script>

<div class="top">
  <div class="segs" role="progressbar" aria-label={t('stepper.progressAria', { etape: name ?? names[phase] })} aria-valuemin="0" aria-valuemax={TEMPS.length} aria-valuenow={TEMPS.indexOf(phase) + 1}>
    {#each TEMPS as i}
      <div class="seg" style:flex={FLEX[i]}><div style:width="{fill(i)}%"></div></div>
    {/each}
  </div>
  <button class="icon" aria-label={t('stepper.quitter')} onclick={onquit}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
  </button>
</div>
<div class="sub">
  <span class="name">{name ?? names[phase]}</span>
  <span class="xp" class:pop aria-live="polite" onanimationend={() => (pop = false)}>{t('stepper.gain', { n: gain })}{#if total}{t('stepper.avancement', { n: Math.min(n, total), total })}{/if}</span>
</div>

<style>
  .top { display: flex; align-items: center; gap: 10px; }
  .segs { flex: 1; display: flex; gap: 5px; }
  .seg { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .seg div { height: 100%; background: var(--ocre); transition: width .3s ease; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .sub { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-2); margin-top: -4px; }
  .xp { font-weight: 700; color: var(--text); }
  .xp.pop { animation: xpPop .5s cubic-bezier(.3, 1.6, .5, 1); color: var(--ocre); }
  @keyframes xpPop { 0% { transform: scale(1); } 40% { transform: scale(1.3); } 100% { transform: scale(1); } }
  :global(html.reduce-motion) .xp.pop { animation: none; }
  .name { font-weight: 700; color: var(--ocre); letter-spacing: .05em; text-transform: uppercase; }
</style>
