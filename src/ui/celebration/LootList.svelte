<script lang="ts">
  // Contenu d'un coffre ouvert : un objet par carte, l'objet rare cerclé d'ocre doré (le violet est réservé à « Excellent »).
  import { BY_ID } from '../../engine/boutique'
  import { OBJETS, RARES, type ChestContent, type ObjetId } from '../../engine/objets'
  import { objetIcon } from '../coeurs/store'
  import Icone from '../boutique/Icone.svelte'
  import Leu from '../lei/Leu.svelte'

  let { content }: { content: ChestContent } = $props()
  const acc = $derived(content.accessoire ? BY_ID.get(content.accessoire) : undefined)
  const objets = $derived<{ id: ObjetId; garanti: boolean }[]>([{ id: content.objet, garanti: true }, ...(content.extra ? [{ id: content.extra, garanti: false }] : [])])
</script>

<div class="list">
  {#each objets as o, i}
    <div class="it" class:rare={RARES.includes(o.id)}>
      <img class="px" src={objetIcon(o.id)} alt="" width="34" height="34" />
      <span class="t"><b>{OBJETS[o.id].nom}</b><span class="muted">{OBJETS[o.id].effet} Rangé dans le sac.</span></span>
    </div>
  {/each}
  {#if content.lei}
    <div class="it"><Leu size={34} /><span class="t"><b>+{content.lei} lei</b><span class="muted">Pour la boutique</span></span></div>
  {/if}
  {#if acc}
    <div class="it rare"><Icone objet={acc} size={34} /><span class="t"><b>Accessoire : {acc.nom}</b><span class="muted">À porter dans le vestiaire.</span></span></div>
  {/if}
  {#if content.gel}
    <div class="it" data-gel role="button" tabindex="0"><Icone objet={{ icone: 'gel' }} size={34} /><span class="t"><b>Gel de série</b><span class="muted">Rangé en réserve : il protège ta série un jour manqué.</span></span></div>
  {/if}
</div>

<style>
  .list { display: flex; flex-direction: column; gap: 8px; width: 100%; animation: up .45s cubic-bezier(.2, 1.2, .4, 1) both; }
  .it { display: flex; align-items: center; gap: 12px; background: var(--surface); border-radius: 14px; padding: 10px 12px; text-align: left; }
  .it.rare { background: color-mix(in srgb, var(--ocre) 18%, var(--surface)); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ocre) 70%, transparent); }
  .px { image-rendering: pixelated; flex: none; }
  .t { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .t b { font-size: 15px; }
  .rare .t b::after { content: 'Rare'; font-size: 12px; font-weight: 800; margin-left: 8px; padding: 2px 8px; border-radius: 99px; background: var(--ocre); color: #2a1a08; vertical-align: 1px; }
  .muted { font-size: 13px; line-height: 1.3; color: var(--text-2); }
  @keyframes up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .list { animation: none; } }
  :global(.reduce-motion) .list { animation: none; }
</style>
