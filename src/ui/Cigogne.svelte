<script lang="ts">
  // Barza en origami à facettes (charte du 2026-12-18), sept humeurs : scripts/origami/gen.mjs.
  import { t } from '../i18n'
  import contente from '../assets/cigogne/contente.svg?raw'
  import encourage from '../assets/cigogne/encourage.svg?raw'
  import surprise from '../assets/cigogne/surprise.svg?raw'
  import fiere from '../assets/cigogne/fiere.svg?raw'
  import endormie from '../assets/cigogne/endormie.svg?raw'
  import triste from '../assets/cigogne/triste.svg?raw'
  import hourra from '../assets/cigogne/hourra.svg?raw'
  // Monde britannique : même Barza, foulard anglais (croix rouge bordée de blanc).
  import enContente from '../assets/cigogne/en-contente.svg?raw'
  import enEncourage from '../assets/cigogne/en-encourage.svg?raw'
  import enSurprise from '../assets/cigogne/en-surprise.svg?raw'
  import enFiere from '../assets/cigogne/en-fiere.svg?raw'
  import enEndormie from '../assets/cigogne/en-endormie.svg?raw'
  import enTriste from '../assets/cigogne/en-triste.svg?raw'
  import enHourra from '../assets/cigogne/en-hourra.svg?raw'
  import { BOOT_TARGET_LANG } from '../engine/langs'
  import { liveQuery } from 'dexie'
  import { db } from '../db/db'
  import { ACCESSOIRES, withAccessory } from './accessoires'
  import { cri } from './sfx'
  import { isMartie } from '../engine/succes'
  import type { MessageKey } from '../i18n'

  export type Humeur = 'contente' | 'encourage' | 'surprise' | 'fiere' | 'endormie' | 'triste' | 'hourra'
  const SPRITES: Record<Humeur, string> = BOOT_TARGET_LANG === 'en'
    ? { contente: enContente, encourage: enEncourage, surprise: enSurprise, fiere: enFiere, endormie: enEndormie, triste: enTriste, hourra: enHourra }
    : { contente, encourage, surprise, fiere, endormie, triste, hourra }
  const LABELS: Record<Humeur, MessageKey> = {
    contente: 'cigogne.contente',
    encourage: 'cigogne.encourage',
    surprise: 'cigogne.surprise',
    fiere: 'cigogne.fiere',
    endormie: 'cigogne.endormie',
    triste: 'cigogne.triste',
    hourra: 'cigogne.hourra',
  }

  // `accessoire` : absent = celui que porte la cigogne (profil), `null` = aucun.
  // `touchable` : on peut la toucher, elle sautille et claque du bec (v0.12.1, écrans d'accueil).
  let { humeur = 'encourage', taille = 140, accessoire, touchable = false }: { humeur?: Humeur; taille?: number; accessoire?: string | null; touchable?: boolean } = $props()
  let poke = $state(false)
  function touch() {
    cri()
    poke = false
    requestAnimationFrame(() => (poke = true))
  }
  const profile = liveQuery(() => db.profile.get('me'))
  let worn = $derived(accessoire === undefined ? $profile?.accessory : accessoire ?? undefined)
  // Le mărțișor se porte en mars seulement (VALIDÉ : « porté tout le mois »).
  let acc = $derived(worn === 'martisor' && accessoire === undefined && !isMartie(new Date()) ? undefined : worn)
  // Toutes les humeurs ont la même toile carrée (viewBox -2 8 80 80).
  const ratio = '1 / 1'
  let label = $derived(t(LABELS[humeur]) + (acc && acc in ACCESSOIRES ? t('cigogne.avec', { x: ACCESSOIRES[acc as keyof typeof ACCESSOIRES].avec ?? t('cigogne.son', { nom: ACCESSOIRES[acc as keyof typeof ACCESSOIRES].nom.toLowerCase() }) }) : ''))
</script>

{#if touchable}
  <button class="cigogne touch" class:poke aria-label={t('cigogne.touche', { label })} style:width="{taille}px" style:aspect-ratio={ratio} onclick={touch} onanimationend={() => (poke = false)}>
    {@html withAccessory(SPRITES[humeur], acc)}
  </button>
{:else}
  <div class="cigogne" role="img" aria-label={label} style:width="{taille}px" style:aspect-ratio={ratio}>
    {@html withAccessory(SPRITES[humeur], acc)}
  </div>
{/if}

<style>
  .cigogne { aspect-ratio: 1 / 1; }
  .touch { display: block; flex: none; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; transform-origin: 50% 100%; }
  .touch.poke { animation: poke .45s ease-out; }
  @keyframes poke { 0% { transform: none; } 25% { transform: translateY(-10px) rotate(-6deg) scale(1.04, .97); } 55% { transform: rotate(4deg); } 80% { transform: rotate(-2deg); } 100% { transform: none; } }
  .cigogne :global(svg) { width: 100%; height: auto; overflow: visible; }
  .cigogne :global(.x-happy) { animation: hop 1.4s ease-in-out infinite; transform-origin: 50% 100%; }
  .cigogne :global(.x-hourra) { animation: hop .8s ease-in-out infinite; transform-origin: 50% 100%; }
  .cigogne :global(.x-hourra .wl) { transform-box: fill-box; transform-origin: 100% 100%; animation: flapl .4s ease-in-out infinite alternate; }
  .cigogne :global(.x-hourra .wr) { transform-box: fill-box; transform-origin: 0 100%; animation: flapr .4s ease-in-out infinite alternate; }
  @keyframes flapl { to { transform: rotate(14deg); } }
  @keyframes flapr { to { transform: rotate(-14deg); } }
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
