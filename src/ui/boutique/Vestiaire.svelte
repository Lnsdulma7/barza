<script lang="ts">
  // M9 · Vestiaire (maquette M9-vestiaire, lot 12, validée) : ce que tu portes et tout ce que tu possèdes,
  // achats et objets gagnés ensemble. Un seul objet par emplacement.
  import { wear, wearable } from '../../db/boutique-data'
  import { CATALOGUE, OPTIONNELS, type Emplacement } from '../../engine/boutique'
  import { ACCESSOIRES } from '../accessoires'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import Icone from './Icone.svelte'
  import { shopLive } from './store'
  import { onMount } from 'svelte'
  import { exploitAccessories, type Exploit } from '../../db/succes-data'

  // V1 · Accessoires d'exploit à gagner (lot 16, VALIDÉ : dans le Vestiaire, avec cadenas et condition).
  let exploits = $state<Exploit[]>([])
  onMount(async () => { exploits = await exploitAccessories() })

  const shop = shopLive()
  const SLOTS: { slot: Emplacement; label: string; icone: string; vide: string }[] = [
    { slot: 'accessoire', label: 'Accessoire', icone: 'chapeau', vide: 'Aucun' },
    { slot: 'theme', label: 'Thème', icone: 'palette', vide: 'Broderie' },
    { slot: 'frise', label: 'Frise', icone: 'frise', vide: 'Damier' },
    { slot: 'timbre', label: 'Sons', icone: 'notes', vide: 'Bois' },
    { slot: 'titre', label: 'Titre', icone: 'titre', vide: 'Aucun' },
    { slot: 'decor', label: 'Décor d’accueil', icone: 'nid', vide: 'Aucun' },
    { slot: 'confettis', label: 'Confettis', icone: 'confettis', vide: 'Habituels' },
    { slot: 'cri', label: 'Cri de Barza', icone: 'fluier', vide: 'Claquement' },
    { slot: 'cadre', label: 'Cadre de profil', icone: 'frise', vide: 'Aucun' },
    { slot: 'bulle', label: 'Bulle de Barza', icone: 'souhait', vide: 'Habituelle' },
    { slot: 'tenue_lilia', label: 'Tenue de Lilia', icone: 'ie', vide: 'Habituelle' },
    { slot: 'tenue_nicu', label: 'Tenue de Nicu', icone: 'caciula', vide: 'Habituelle' },
    { slot: 'tenue_bunica', label: 'Tenue de bunica', icone: 'tenue', vide: 'Habituelle' },
  ]
  let open = $state<Emplacement | null>(null)
  const current = (slot: Emplacement) => (slot === 'accessoire' ? $shop?.accessory : $shop?.look[slot])
  function nameOf(slot: Emplacement, value?: string): string | undefined {
    if (!value || !$shop) return undefined
    if (slot === 'accessoire') return (ACCESSOIRES as Record<string, { nom: string }>)[value]?.nom
    return wearable(slot, $shop).find((w) => w.value === value)?.nom
  }
  const iconOf = (slot: Emplacement, value?: string) =>
    CATALOGUE.find((o) => o.slot === slot && o.value === value) ?? (slot === 'accessoire' && value ? { icone: value } : { icone: SLOTS.find((s) => s.slot === slot)!.icone })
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
          {#if options.length > (OPTIONNELS.includes(s.slot) ? 0 : 1)}
            <button class="chg" aria-expanded={open === s.slot} onclick={() => (open = open === s.slot ? null : s.slot)}>Changer</button>
          {:else}
            <a class="chg" href="#/profil/boutique">Boutique</a>
          {/if}
        </div>
        {#if open === s.slot}
          <div class="opts" role="radiogroup" aria-label={s.label}>
            {#if OPTIONNELS.includes(s.slot)}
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
    {#if exploits.some((x) => !x.earned)}
      <span class="label">Accessoires à gagner</span>
      {#each exploits.filter((x) => !x.earned) as x (x.value)}
        <div class="card lock">
          <span class="ico"><Icone objet={{ icone: x.value }} size={30} /></span>
          <span class="st"><b>{x.nom}</b><span class="muted s12">{x.desc}</span>
            {#if x.progress}<span class="bar" aria-hidden="true"><span style:width="{(x.progress[0] / x.progress[1]) * 100}%"></span></span>{/if}
            <span class="ocre s12">{x.condition}{x.progress ? ` · ${x.progress[0]} / ${x.progress[1]}` : ''}</span></span>
          <Icone objet={{ icone: 'cadenas' }} size={22} />
        </div>
      {/each}
    {/if}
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
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .lock { display: flex; gap: 12px; align-items: center; padding: 10px 12px; }
  .lock .ico { width: 48px; height: 48px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; filter: grayscale(1) brightness(1.1); opacity: .6; }
  .lock b { color: var(--text-2); }
  .bar { display: block; height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; margin: 3px 0; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .ocre { color: var(--ocre); }
  p { margin: 0; }
</style>
