<script lang="ts">
  // U3 · Nouveau badge en fin d'exercice (lot 16, VALIDÉ), avec l'accessoire d'exploit éventuel.
  import { t } from '../../i18n'
  import { wear } from '../../db/boutique-data'
  import { ACCESSOIRES_EXPLOIT } from '../../db/succes-data'
  import { LEI_NIVEAU, mesure, NIVEAU_FR, type Badge } from '../../engine/succes'
  import Cigogne from '../Cigogne.svelte'
  import Leu from '../lei/Leu.svelte'
  import { badgeUrl } from './assets'
  import { confetti, reducedMotion } from '../fx/confetti'
  import { feedback, haptic } from '../sfx'
  import { onMount } from 'svelte'

  let { badges }: { badges: Badge[] } = $props()
  let worn = $state('')
  let host = $state<HTMLElement>()

  // Animation de déblocage : elle se joue quand le badge est vraiment à l'écran (la fin d'exercice est longue, il peut être plus bas),
  // une fois par badge. Carte qui jaillit, médaille qui pivote, lueur, confettis, fanfare « butin ». Sans mouvement si « Réduire les animations ».
  onMount(() => {
    const cards = [...(host?.querySelectorAll<HTMLElement>('.badge') ?? [])]
    const io = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { io?.unobserve(e.target); play(e.target as HTMLElement) }
    }, { threshold: 0.6 })
    for (const c of cards) io ? io.observe(c) : play(c)
    return () => io?.disconnect()
  })
  function play(card: HTMLElement) {
    void feedback('butin')
    void haptic('tic')
    if (reducedMotion()) return
    const img = card.querySelector<HTMLElement>('.px')
    card.animate([{ transform: 'scale(.9)', boxShadow: '0 0 0 0 rgba(233,184,114,0)' }, { transform: 'scale(1.04)', boxShadow: '0 0 28px 6px rgba(233,184,114,.7)', offset: 0.4 }, { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(233,184,114,0)' }], { duration: 1100, easing: 'cubic-bezier(.3,.8,.3,1)' })
    img?.animate([{ transform: 'rotateY(180deg) scale(.4)', opacity: 0 }, { transform: 'rotateY(0) scale(1.35)', opacity: 1, offset: 0.55 }, { transform: 'scale(1)' }], { duration: 900, delay: 150, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'backwards' })
    const r = (img ?? card).getBoundingClientRect()
    setTimeout(() => confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, 60), 450)
  }
</script>

<div bind:this={host} class="badges">
{#each badges as b (b.succes.id + b.niveau)}
  {@const acc = b.succes.accessoire?.niveau === b.niveau ? b.succes.accessoire.value : undefined}
  <div class="card badge">
    <span class="label">{t('badgesFin.nouveau')}</span>
    <div class="row">
      <img class="px" src={badgeUrl(b.succes.famille, b.niveau)} alt={t('badgesFin.alt', { nom: b.succes.nom, niveau: NIVEAU_FR[b.niveau] })} width="64" height="64" />
      <span class="txt">
        <b class="t">{t('badgesFin.titre', { nom: b.succes.nom, niveau: NIVEAU_FR[b.niveau] })}</b>
        <span class="muted s13">{t('badgesFin.seuil', { n: b.succes.seuils[b.niveau], mesure: mesure(b.succes, b.succes.seuils[b.niveau]) })}</span>
        <span class="lei"><Leu size={18} /> <b>{t('succes.lei', { n: LEI_NIVEAU[b.niveau] })}</b></span>
      </span>
    </div>
    {#if acc}
      <div class="acc">
        <Cigogne humeur="fiere" taille={60} accessoire={acc} />
        <span class="txt"><b>{ACCESSOIRES_EXPLOIT[acc].nom}</b><span class="muted s13">{t('badgesFin.nouvelAccessoire')}</span></span>
      </div>
      <button class="btn secondary block" disabled={worn === acc} onclick={async () => { await wear('accessoire', acc); worn = acc }}>{worn === acc ? t('badgesFin.portee') : t('badgesFin.porter')}</button>
    {/if}
  </div>
{/each}
</div>

<style>
  .badges { display: contents; }
  .badge { padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; border: 0; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .row, .acc { display: flex; gap: 14px; align-items: center; }
  .acc { background: var(--surface-2); border-radius: 10px; padding: 10px 12px; }
  .px { image-rendering: pixelated; flex: none; }
  .txt { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .t { font-family: var(--font-title); font-size: 20px; }
  .lei { display: flex; align-items: center; gap: 6px; font-size: 14px; }
  .s13 { font-size: 13px; }
</style>
