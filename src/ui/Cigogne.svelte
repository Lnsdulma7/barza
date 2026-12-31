<script lang="ts">
  // Barza de profil en origami, sept humeurs, foulard rouge partout : dessinée en volume par scripts/origami/src/barza/.
  import { t } from '../i18n'
  import contente from '../assets/cigogne/contente.svg?raw'
  import encourage from '../assets/cigogne/encourage.svg?raw'
  import surprise from '../assets/cigogne/surprise.svg?raw'
  import fiere from '../assets/cigogne/fiere.svg?raw'
  import endormie from '../assets/cigogne/endormie.svg?raw'
  import triste from '../assets/cigogne/triste.svg?raw'
  import hourra from '../assets/cigogne/hourra.svg?raw'
  import { liveQuery } from 'dexie'
  import { db } from '../db/db'
  import { ACCESSOIRES, withAccessory, chargerCalque, calqueEnCache } from './accessoires'
  import { cri } from './sfx'
  import { isMartie } from '../engine/succes'
  import type { MessageKey } from '../i18n'

  export type Humeur = 'contente' | 'encourage' | 'surprise' | 'fiere' | 'endormie' | 'triste' | 'hourra'
  const SPRITES: Record<Humeur, string> = { contente, encourage, surprise, fiere, endormie, triste, hourra }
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
  // Le dessin de l'accessoire est chargé à la demande ; la cigogne s'affiche d'abord sans, puis le reçoit.
  let calqueCharge = $state<{ acc: string; dessin: string } | undefined>()
  $effect(() => {
    const a = acc
    if (!a) return
    chargerCalque(a).then((dessin) => { if (dessin) calqueCharge = { acc: a, dessin } })
  })
  let calque = $derived(acc ? (calqueCharge?.acc === acc ? calqueCharge.dessin : calqueEnCache(acc)) : undefined)
  // Toutes les humeurs ont la même toile carrée (viewBox -2 8 80 80).
  const ratio = '1 / 1'
  let label = $derived(t(LABELS[humeur]) + (acc && acc in ACCESSOIRES ? t('cigogne.avec', { x: ACCESSOIRES[acc as keyof typeof ACCESSOIRES].avec ?? t('cigogne.son', { nom: ACCESSOIRES[acc as keyof typeof ACCESSOIRES].nom.toLowerCase() }) }) : ''))
</script>

{#if touchable}
  <button class="cigogne touch" class:poke aria-label={t('cigogne.touche', { label })} style:width="{taille}px" style:aspect-ratio={ratio} onclick={touch} onanimationend={() => (poke = false)}>
    {@html withAccessory(SPRITES[humeur], acc, calque)}
  </button>
{:else}
  <div class="cigogne" role="img" aria-label={label} style:width="{taille}px" style:aspect-ratio={ratio}>
    {@html withAccessory(SPRITES[humeur], acc, calque)}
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
  /* Hourra : l'aile levée bat depuis l'épaule, en 6 images par battement (le grain du papier est redessiné à chaque image). */
  .cigogne :global(.x-hourra .wl) { transform-box: fill-box; transform-origin: 90% 90%; animation: bat .4s steps(6, jump-none) infinite alternate; }
  @keyframes bat { from { transform: rotate(-6deg); } to { transform: rotate(12deg); } }
  /* Yeux ouverts : un clignement net toutes les 4 s (par sauts, pour ne redessiner que deux images). */
  .cigogne :global(.blink) { transform-box: fill-box; transform-origin: center; animation: cligne 4s step-end infinite; }
  @keyframes cligne { 0%, 95% { transform: none; } 92% { transform: scaleY(.12); } }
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
