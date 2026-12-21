<script lang="ts">
  // Montée de palier sur l'écran de victoire (v0.47) : la médaille se replie et revient dans le nouveau métal,
  // éclats de papier, Verre chantant (une note par palier). Jamais pendant le combat. Animations réduites :
  // le métal change directement, sans bascule ni éclats.
  import { t } from '../../i18n'
  import { onMount } from 'svelte'
  import type { TropheeUp } from '../../db/trophees-data'
  import { PALIER_FR, type Palier } from '../../engine/trophees'
  import { confetti, reducedMotion } from '../fx/confetti'
  import { tropheeFeedback } from '../sfx'
  import Medaille from './Medaille.svelte'

  let { ups }: { ups: TropheeUp[] | Promise<TropheeUp[]> | undefined } = $props()
  let list = $state<TropheeUp[]>([])
  let shown = $state<Palier>(0)
  let flip = $state(false)
  let box = $state<HTMLElement>()

  const METAL: Record<number, string[]> = { 1: ['#b0703a', '#f2b884', '#6e3f1c'], 2: ['#aab2bc', '#f6f9fc', '#5f6672'], 3: ['#d9a527', '#fff0a6', '#8a5d0e'] }

  onMount(async () => {
    list = (await ups) ?? []
    const u = list[0]
    if (!u) return
    shown = u.avant
    const rm = reducedMotion()
    setTimeout(() => {
      if (rm) { shown = u.apres } else {
        flip = true
        setTimeout(() => { shown = u.apres; flip = false }, 320)
      }
      setTimeout(() => {
        void tropheeFeedback(u.apres as 1 | 2 | 3)
        if (!rm && box) {
          const r = box.getBoundingClientRect()
          confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, 30 + u.apres * 15, [...METAL[u.apres], '#c8433d', '#f6eee4'])
        }
      }, rm ? 0 : 360)
    }, rm ? 0 : 700)
  })
  const titre = (u: TropheeUp) => (u.avant === 0 ? t('tropheeGagne.nouveau') : t('tropheeGagne.enPalier', { palier: PALIER_FR[u.apres].toLowerCase() }))
</script>

{#if list[0]}
  {@const u = list[0]}
  <a class="card tg" href="#/accueil/trophees" aria-live="polite">
    <span class="m" class:flip bind:this={box}><Medaille def={u.def} palier={shown} taille={74} /></span>
    <span class="t">
      <span class="label">{titre(u)}</span>
      <b>{u.def.nom}</b>
      <span class="muted s13">{PALIER_FR[u.apres]} · {u.def.mesure ? `${u.n} ${u.def.mesure}` : t('tropheeGagne.victoires', { n: u.n })}</span>
      {#each list.slice(1) as o}
        <span class="muted s13">{t('tropheeGagne.aussi', { nom: o.def.nom, palier: PALIER_FR[o.apres].toLowerCase() })}</span>
      {/each}
    </span>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
  </a>
{/if}

<style>
  .tg { display: flex; align-items: center; gap: 14px; text-decoration: none; color: var(--text); perspective: 600px; }
  .m { flex: none; transition: transform .32s ease-in, filter .32s; }
  .m.flip { transform: rotateY(95deg) scale(.9); filter: brightness(1.8); }
  .t { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .t b { font-family: var(--font-title); font-size: 19px; }
  .label { font-size: 13px; font-weight: 800; color: var(--ocre); }
  .s13 { font-size: 13px; }
</style>
