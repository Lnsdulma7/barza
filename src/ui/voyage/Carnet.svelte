<script lang="ts">
  import Cible from '../Cible.svelte'
  import { t } from '../../i18n'
  import { BOOT_TARGET_LANG, tx } from '../../engine/langs'
  // M7 · Carnet de famille (maquette M7-carnet, lot 9) : les alliés rencontrés au fil du voyage.
  import SubHead from '../progress/SubHead.svelte'
  import { allyStage } from '../../engine/journey'
  import { ALLIES, STAGES } from '../../db/journey-data'
  import { allySprite } from './assets'
  import { journeyLive } from './store'

  const j = journeyLive()
  // Ordre du voyage : ceux de Chișinău d'abord, puis par étape.
  const order = [...ALLIES.keys()].sort((a, b) => allyStage(STAGES, a) - allyStage(STAGES, b))
</script>

<section class="carnet">
  <SubHead over={t('voyage.profil')} title={t('carnetFamille.titre')} />
  <p class="muted lead">{t('carnetFamille.intro')}</p>
  {#if $j}
    {#each order as id (id)}
      {@const a = ALLIES.get(id)!}
      {#if $j.met.includes(id)}
        <a class="card row" href="#/profil/carnet/{id}">
          <img src={allySprite(id, 'content')} alt={a.name} width="56" height="60" />
          <span class="txt"><b>{a.name}</b><span class="meta">{tx(a.age)} · {tx(a.place)}</span><span lang={BOOT_TARGET_LANG} class="s13"><Cible text={a.lines[0].ro} cadre={(s) => `« ${s} »`} /></span></span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
        </a>
      {:else}
        {@const k = allyStage(STAGES, id)}
        <div class="card row off">
          <span class="q" aria-hidden="true">?</span>
          <span class="txt"><b>{t('allie.pasRencontre')}</b><span class="muted s12">{t('carnetFamille.etapeVille', { n: k + 1, ville: STAGES[k].name })}</span></span>
        </div>
      {/if}
    {/each}
  {/if}
</section>

<style>
  .carnet { display: flex; flex-direction: column; gap: 10px; }
  .lead { margin: 0; font-size: 14px; line-height: 1.45; }
  .row { display: flex; gap: 12px; align-items: center; padding: 12px; color: var(--text); text-decoration: none; }
  .row img { image-rendering: pixelated; flex: none; }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .txt b { font-size: 15px; }
  .meta { font-size: 12px; color: var(--ocre); }
  .s13 { font-size: 13px; }
  .s12 { font-size: 12px; }
  .off { opacity: .55; }
  .q { width: 56px; height: 60px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; font-family: var(--font-title); font-size: 22px; color: var(--text-2); }
</style>
