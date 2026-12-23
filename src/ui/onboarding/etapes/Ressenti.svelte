<script lang="ts">
  // Écran 2 : niveau ressenti. Il ne fait que choisir par où le test commence (engine/placement.ts).
  import { t } from '../../../i18n'
  import { RESSENTIS } from '../../../engine/parcours'
  import type { Ressenti } from '../../../engine/placement'
  import Haut from './Haut.svelte'
  import Bulle from './Bulle.svelte'

  let { etape, total, valeur = $bindable(), langue, onretour, onsuite }: { etape: number; total: number; valeur: Ressenti | undefined; langue: string; onretour: () => void; onsuite: () => void } = $props()
</script>

<div class="ob">
  <Haut {etape} {total} {onretour} />
  <Bulle texte={t('parcours.ressenti.titre', { langue })} />
  <div class="rs" role="radiogroup" aria-label={t('parcours.ressenti.titre', { langue })}>
    {#each RESSENTIS as r}
      <label class="rs-ligne" class:sel={valeur === r}>
        <input type="radio" name="ressenti" value={r} bind:group={valeur} />
        <span class="barres" aria-hidden="true">{#each [1, 2, 3, 4] as b}<i class:o={b <= Math.min(4, r)} style:height="{6 + b * 4}px"></i>{/each}</span>
        <span>{t(`parcours.ressenti.niveaux.${r}`, { langue })}</span>
      </label>
    {/each}
  </div>
  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" disabled={valeur === undefined} onclick={onsuite}>{t('parcours.continuer')}</button></div>
</div>

<style>
  .rs { display: flex; flex-direction: column; gap: 8px; }
  .rs-ligne { position: relative; display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 6px 14px; background: var(--surface); border: 2px solid var(--line); border-radius: 16px; font-size: 15px; font-weight: 700; cursor: pointer; transition: border-color .25s, background-color .25s; }
  .rs-ligne input { position: absolute; opacity: 0; pointer-events: none; }
  .rs-ligne.sel { border-color: var(--sq-line-on); background: var(--sq-card-on); }
  .rs-ligne:has(input:focus-visible) { outline: 3px solid var(--ocre); outline-offset: 2px; }
  .barres { display: flex; align-items: flex-end; gap: 3px; width: 28px; height: 22px; flex: none; }
  .barres i { flex: 1; border-radius: 2px; background: var(--surface-2); }
  .barres i.o { background: linear-gradient(0deg, #e8890c, #ffc94a); }
  .btn:disabled { opacity: .45; cursor: default; }
</style>
