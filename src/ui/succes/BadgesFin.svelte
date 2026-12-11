<script lang="ts">
  // U3 · Nouveau badge en fin d'exercice (lot 16, VALIDÉ), avec l'accessoire d'exploit éventuel.
  import { wear } from '../../db/boutique-data'
  import { ACCESSOIRES_EXPLOIT } from '../../db/succes-data'
  import { LEI_NIVEAU, NIVEAU_FR, type Badge } from '../../engine/succes'
  import Cigogne from '../Cigogne.svelte'
  import Leu from '../lei/Leu.svelte'
  import { badgeUrl } from './assets'

  let { badges }: { badges: Badge[] } = $props()
  let worn = $state('')
</script>

{#each badges as b (b.succes.id + b.niveau)}
  {@const acc = b.succes.accessoire?.niveau === b.niveau ? b.succes.accessoire.value : undefined}
  <div class="card badge">
    <span class="label">Nouveau badge</span>
    <div class="row">
      <img class="px" src={badgeUrl(b.succes.famille, b.niveau)} alt="Badge {b.succes.nom}, {NIVEAU_FR[b.niveau]}" width="64" height="64" />
      <span class="txt">
        <b class="t">{b.succes.nom} · {NIVEAU_FR[b.niveau]}</b>
        <span class="muted s13">{b.succes.seuils[b.niveau]} {b.succes.mesure}</span>
        <span class="lei"><Leu size={18} /> <b>+{LEI_NIVEAU[b.niveau]} lei</b></span>
      </span>
    </div>
    {#if acc}
      <div class="acc">
        <Cigogne humeur="fiere" taille={60} accessoire={acc} />
        <span class="txt"><b>{ACCESSOIRES_EXPLOIT[acc].nom}</b><span class="muted s13">Nouvel accessoire, rangé dans le vestiaire.</span></span>
      </div>
      <button class="btn secondary block" disabled={worn === acc} onclick={async () => { await wear('accessoire', acc); worn = acc }}>{worn === acc ? 'Portée par Barza' : 'La porter maintenant'}</button>
    {/if}
  </div>
{/each}

<style>
  .badge { padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; border: 1.5px solid var(--ocre); }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--ocre); }
  .row, .acc { display: flex; gap: 14px; align-items: center; }
  .acc { background: var(--surface-2); border-radius: 10px; padding: 10px 12px; }
  .px { image-rendering: pixelated; flex: none; }
  .txt { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .t { font-family: var(--font-title); font-size: 20px; }
  .lei { display: flex; align-items: center; gap: 6px; font-size: 14px; }
  .s13 { font-size: 13px; }
</style>
