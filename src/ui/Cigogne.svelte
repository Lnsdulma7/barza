<script lang="ts">
  // Cigogne F2b (sprites pixel validés le 2026-12-09), six humeurs.
  import contente from '../assets/cigogne/contente.svg?raw'
  import encourage from '../assets/cigogne/encourage.svg?raw'
  import surprise from '../assets/cigogne/surprise.svg?raw'
  import fiere from '../assets/cigogne/fiere.svg?raw'
  import endormie from '../assets/cigogne/endormie.svg?raw'
  import triste from '../assets/cigogne/triste.svg?raw'
  import { liveQuery } from 'dexie'
  import { db } from '../db/db'
  import { ACCESSOIRES, withAccessory } from './accessoires'

  export type Humeur = 'contente' | 'encourage' | 'surprise' | 'fiere' | 'endormie' | 'triste'
  const SPRITES: Record<Humeur, string> = { contente, encourage, surprise, fiere, endormie, triste }
  const LABELS: Record<Humeur, string> = {
    contente: 'La cigogne est contente',
    encourage: 'La cigogne t’encourage',
    surprise: 'La cigogne est surprise',
    fiere: 'La cigogne est fière',
    endormie: 'La cigogne dort',
    triste: 'La cigogne est triste',
  }

  // `accessoire` : absent = celui que porte la cigogne (profil), `null` = aucun.
  let { humeur = 'encourage', taille = 140, accessoire }: { humeur?: Humeur; taille?: number; accessoire?: string | null } = $props()
  const profile = liveQuery(() => db.profile.get('me'))
  let acc = $derived(accessoire === undefined ? $profile?.accessory : accessoire ?? undefined)
  let label = $derived(LABELS[humeur] + (acc && acc in ACCESSOIRES ? `, avec son ${ACCESSOIRES[acc as keyof typeof ACCESSOIRES].nom.toLowerCase()}` : ''))
</script>

<div class="cigogne" role="img" aria-label={label} style:width="{taille}px">
  {@html withAccessory(SPRITES[humeur], acc)}
</div>

<style>
  .cigogne { aspect-ratio: 32 / 33; }
  .cigogne :global(svg) { width: 100%; height: auto; overflow: visible; image-rendering: pixelated; }
  .cigogne :global(.x-happy) { animation: hop 1.4s ease-in-out infinite; transform-origin: 50% 100%; }
  .cigogne :global(.x-enc) { animation: hop 2.4s ease-in-out infinite; transform-origin: 50% 100%; }
  .cigogne :global(.x-wow) { animation: jump 2.4s ease-out infinite; transform-origin: 50% 100%; }
  .cigogne :global(.x-proud) { animation: puff 3s ease-in-out infinite; transform-origin: 50% 100%; }
  .cigogne :global(.x-sleep) { animation: breathe 4s ease-in-out infinite; transform-origin: 50% 100%; }
  .cigogne :global(.x-sad) { animation: sink 4s ease-in-out infinite; transform-origin: 50% 100%; }
  .cigogne :global(.zz) { animation: fz 3s ease-in-out infinite; }
  .cigogne :global(.sp) { animation: tw 1.8s ease-in-out infinite; transform-origin: center; }
  .cigogne :global(.tear) { animation: tear 3s ease-in infinite; }
  @keyframes hop { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-8px); } }
  @keyframes jump { 0%, 60%, 100% { transform: translateY(0); } 15% { transform: translateY(-12px); } }
  @keyframes puff { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.03); } }
  @keyframes breathe { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.025); } }
  @keyframes sink { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(2px); } }
  @keyframes fz { 0% { transform: translateY(1px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(-2px); opacity: 0; } }
  @keyframes tw { 0%, 100% { opacity: .4; } 50% { opacity: 1; } }
  @keyframes tear { 0%, 20% { transform: translateY(0); opacity: 1; } 80% { transform: translateY(3px); opacity: 0; } 100% { opacity: 0; } }
</style>
