<script lang="ts">
  // Porte Conjugaison : le verbe du jour, les temps (avec leur avancement), le boss, les jeux et tous les verbes.
  // Les couples verbe + temps à revoir sont dans Réviser (onglet Verbes).
  import { liveQuery } from 'dexie'
  import { t } from '../../i18n'
  import { tx } from '../../engine/langs'
  import { BOSS_UNLOCK, TENSE_BY_ID, bossProgress, filterVerbs, slots, verbOfDay, type TenseId, type VerbSelection } from '../../engine/conj'
  import { CORE_TENSES, solidVerbs, tenseProgress } from '../../engine/portes'
  import { loadConjContext, loadConjSettings } from '../../db/conj-data'
  import { go } from '../router.svelte'
  import { bossSprite } from '../voyage/assets'
  import SubHead from '../progress/SubHead.svelte'
  import { mark } from '../escalier/jour.svelte'
  import PreparerSheet from '../conj/PreparerSheet.svelte'
  import { conjSession, MODES, type ConjMode } from '../conj/state.svelte'
  import Ligne from './Ligne.svelte'

  const ctx = liveQuery(() => loadConjContext())
  let sheet = $state<Exclude<ConjMode, 'boss'> | null>(null)

  let view = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    const vdj = verbOfDay(c.verbs, new Date())
    return {
      count: c.verbs.length,
      solid: solidVerbs(c.verbs, c.skills),
      vdj,
      vdjForms: vdj ? slots(vdj, 'prezent').slice(0, 3).map((s) => s.expected).join(', ') : '',
      tenses: CORE_TENSES.map((id) => ({ id, ...tenseProgress(c.verbs, c.skills, id) })).filter((x) => x.total > 0),
      boss: bossProgress(c.verbs, c.skills),
      bossVerbs: c.verbs.filter((v) => v.boss).map((v) => v.inf),
    }
  })

  function train() {
    const v = view?.vdj
    if (!v) return
    mark(`tableau:${v.id}`)
    conjSession.current = { mode: 'tableau', title: t('conj.accueil.tableau.titreSession', { inf: v.inf }), verbIds: [v.id], tenses: ['prezent'], length: 1, pairs: [{ verbId: v.id, tense: 'prezent' }] }
    go('apprendre', 'conjugaisons/session')
  }
  const pct = (done: number, total: number) => Math.round((done / Math.max(1, total)) * 100)
</script>

<section>
  <SubHead title={t('apprendre.portes.conjugaison')} subtitle={view?.count ? t('apprendre.conjPage.solides', { done: view.solid, total: view.count }) : ''} back="#/apprendre" />

  {#if view && !view.count}
    <div class="card empty"><p class="muted">{t('conj.accueil.installation')}</p></div>
  {:else if view}
    {#if view.vdj}
      <div class="card vdj">
        <span class="vdj-t">
          <span class="vdj-k">{t('apprendre.conjPage.vdj')}</span>
          <a class="vdj-inf" href="#/apprendre/conjugaisons/verbe/{encodeURIComponent(view.vdj.id)}"><span lang="ro">{view.vdj.inf}</span> <small>{tx(view.vdj.fr)}</small></a>
          <span lang="ro" class="vdj-f">{view.vdjForms}…</span>
        </span>
        <button class="vdj-go" onclick={train}>{t('apprendre.portes.entrainer')}</button>
      </div>
    {/if}

    <h2 class="sec">{t('apprendre.conjPage.temps')}</h2>
    <div class="card list">
      {#each view.tenses as x (x.id)}
        <Ligne titre={TENSE_BY_ID[x.id as TenseId].label} sous={t('apprendre.portes.avancement', { pct: pct(x.done, x.total) })} href="#/apprendre/conjugaisons/temps/{x.id}">
          {#snippet droite()}<span class="mini" aria-hidden="true"><i style:width="{pct(x.done, x.total)}%"></i></span>{/snippet}
        </Ligne>
      {/each}
      <Ligne titre={t('apprendre.conjPage.avances')} sous={t('apprendre.conjPage.avancesSous')} href="#/apprendre/conjugaisons/temps/plusCaPerfect" />
      <Ligne titre={t('apprendre.conjPage.boss')} sous={view.bossVerbs.slice(0, 3).join(', ') + '…'} ro href="#/apprendre/conjugaisons/boss">
        {#snippet gauche()}<img src={bossSprite('baba')} alt="" width="40" height="44" />{/snippet}
        {#snippet droite()}<b class="pct">{Math.round(view.boss * 100)} %</b>{/snippet}
      </Ligne>
    </div>

    <h2 class="sec">{t('apprendre.conjPage.jeux')}</h2>
    <div class="card list">
      {#each Object.entries(MODES) as [id, m] (id)}
        <Ligne icone="jeu" titre={m.label} sous={m.sub} onclick={() => (sheet = id as Exclude<ConjMode, 'boss'>)} />
      {/each}
    </div>

    <div class="card list sp">
      <Ligne icone="liste" titre={t('apprendre.portes.verbes')} sous={t('apprendre.portes.verbesSous', { n: view.count })} href="#/apprendre/conjugaisons/verbes" />
      <Ligne icone="tableau" titre={t('apprendre.portes.memo')} sous={t('apprendre.portes.memoSous')} href="#/apprendre/grammaire/memo" />
    </div>
  {/if}
</section>

{#if sheet}<PreparerSheet mode={sheet} onclose={() => (sheet = null)} />{/if}

<style>
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
  .empty { margin-top: 14px; padding: 16px; }
  .vdj { display: flex; align-items: center; gap: 12px; margin-top: 16px; padding: 14px 16px; }
  .vdj-t { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; }
  .vdj-k { font-size: 14px; color: var(--text-2); }
  .vdj-inf { font-size: 21px; font-weight: 800; line-height: 1.3; color: var(--text); text-decoration: none; }
  .vdj-inf small { font-size: 16px; font-weight: 500; color: var(--text-2); display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .vdj-f { font-size: 14px; font-weight: 600; color: var(--ocre); }
  .vdj-go { flex: none; white-space: nowrap; min-height: 44px; padding: 0 16px; border: 0; border-radius: 999px; background: none; box-shadow: inset 0 0 0 1.5px var(--text); color: var(--text); font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
  .sec { font-size: 17px; font-weight: 700; margin: 28px 2px 10px; }
  .list { padding: 0; overflow: hidden; }
  .list.sp { margin-top: 14px; }
  .list :global(.ligne + .ligne) { border-top: 1px solid var(--line); }
  .mini { display: block; width: 64px; height: 8px; flex: none; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
  .mini i { display: block; height: 100%; border-radius: 999px; background: var(--juste, #2f7a28); }
  .pct { font-size: 14px; font-weight: 800; color: var(--ocre); }
</style>
