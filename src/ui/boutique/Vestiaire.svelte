<script lang="ts">
  // M9 · Vestiaire (maquette M9-vestiaire, lot 12, validée) : ce que tu portes et tout ce que tu possèdes,
  // achats et objets gagnés ensemble. Un seul objet par emplacement.
  import { wear, wearable } from '../../db/boutique-data'
  import { CATALOGUE, type Emplacement } from '../../engine/boutique'
  import { ACCESSOIRES } from '../accessoires'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import Icone from './Icone.svelte'
  import { shopLive } from './store'

  const shop = shopLive()
  const SLOTS: { slot: Emplacement; label: string; icone: string; vide: string }[] = [
    { slot: 'accessoire', label: 'Accessoire', icone: 'chapeau', vide: 'Aucun' },
    { slot: 'theme', label: 'Thème', icone: 'palette', vide: 'Broderie' },
    { slot: 'frise', label: 'Frise', icone: 'frise', vide: 'Damier' },
    { slot: 'timbre', label: 'Sons', icone: 'notes', vide: 'Bois' },
    { slot: 'titre', label: 'Titre', icone: 'titre', vide: 'Aucun' },
  ]
  let open = $state<Emplacement | null>(null)
  const current = (slot: Emplacement) => (slot === 'accessoire' ? $shop?.accessory : $shop?.look[slot])
  function nameOf(slot: Emplacement, value?: string): string | undefined {
    if (!value || !$shop) return undefined
    if (slot === 'accessoire') return (ACCESSOIRES as Record<string, { nom: string }>)[value]?.nom
    return wearable(slot, $shop).find((w) => w.value === value)?.nom
  }
  const iconOf = (slot: Emplacement, value?: string) =>
    CATALOGUE.find((o) => o.slot === slot && o.value === value) ?? (slot === 'accessoire' && value === 'sac' ? { icone: 'sac' } : { icone: SLOTS.find((s) => s.slot === slot)!.icone })
</script>

<section class="vest">
  <SubHead over="Profil" title="Vestiaire" />
  {#if $shop}
    <div class="hero"><Cigogne humeur="fiere" taille={120} /></div>
    <div class="card slots">
      {#each SLOTS as s}
        {@const v = current(s.slot)}
        {@const options = wearable(s.slot, $shop)}
        <div class="slot">
          <Icone objet={iconOf(s.slot, v)} size={36} />
          <span class="st"><span class="muted s12">{s.label}</span><b lang={s.slot === 'titre' ? 'ro' : undefined}>{s.slot === 'titre' && v ? `« ${v} »` : nameOf(s.slot, v) ?? s.vide}</b></span>
          {#if options.length > (s.slot === 'accessoire' || s.slot === 'titre' ? 0 : 1)}
            <button class="chg" aria-expanded={open === s.slot} onclick={() => (open = open === s.slot ? null : s.slot)}>Changer</button>
          {:else}
            <a class="chg" href="#/profil/boutique">Boutique</a>
          {/if}
        </div>
        {#if open === s.slot}
          <div class="opts" role="radiogroup" aria-label={s.label}>
            {#if s.slot === 'accessoire' || s.slot === 'titre'}
              <button role="radio" aria-checked={!v} class="opt" class:on={!v} onclick={() => wear(s.slot, undefined)}>Aucun</button>
            {/if}
            {#each options as w}
              <button role="radio" aria-checked={v === w.value} class="opt" class:on={v === w.value} onclick={() => wear(s.slot, w.value)}>
                {w.nom}{#if w.origine}<span class="muted s12"> · {w.origine}</span>{/if}
              </button>
            {/each}
          </div>
        {/if}
      {/each}
    </div>
    <p class="muted s12">Les objets gagnés (voyage, exploits, coffres) et achetés sont rangés ici ensemble. <a href="#/profil/boutique">Aller à la boutique →</a></p>
  {/if}
</section>

<style>
  .vest { display: flex; flex-direction: column; gap: 12px; }
  .hero { display: flex; justify-content: center; }
  .slots { padding: 2px 14px; }
  .slot { display: flex; align-items: center; gap: 12px; min-height: 56px; border-bottom: 1px solid var(--line); }
  .st { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .chg { min-height: 44px; background: none; border: 0; color: var(--ocre); font-weight: 600; font-size: 14px; cursor: pointer; text-decoration: none; display: flex; align-items: center; }
  .opts { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .opt { min-height: 44px; border: 1px solid var(--line); background: var(--surface-2); border-radius: 10px; padding: 0 12px; font-size: 14px; cursor: pointer; }
  .opt.on { border: 2px solid var(--accent); font-weight: 700; }
  .s12 { font-size: 12px; }
  p { margin: 0; }
</style>
