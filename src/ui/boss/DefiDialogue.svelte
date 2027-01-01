<script lang="ts">
  import Cible from '../Cible.svelte'
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import SonIcone from '../SonIcone.svelte'
  // D1 · D2 · Dialogue de défi (v0.17) : 3 bulles très courtes entre le boss et Barza, avant chaque combat.
  // Plein écran, « Passer » à tout moment ; le super boss a un fond doré, les boss d'Apprendre un fond rouge brun.
  import type { DefiBubble } from '../../engine/quete'
  import Cigogne from '../Cigogne.svelte'
  import { speakTarget } from '../speech'
  import { bossSprite } from '../voyage/assets'

  let { bossId, name, kicker, bubbles, sup = false, onstart, onskip }: {
    bossId: string; name: string; kicker: string; bubbles: DefiBubble[]; sup?: boolean; onstart: () => void; onskip?: () => void
  } = $props()
</script>

<div class="defi" class:sup role="dialog" aria-modal="true" aria-label={t('defiDialogue.aria', { nom: name })}>
  <div class="top"><span class="kick">{kicker}</span><button class="skip" onclick={onskip ?? onstart}>{t('defiDialogue.passer')}</button></div>
  <div class="boss">
    <div class="halo" aria-hidden="true"></div>
    <img class="px bob" src={bossSprite(bossId, 'defi')} alt={name} width={sup ? 170 : 150} height={sup ? 182 : 161} />
  </div>
  <h1 lang={getTargetLang()}>{name}</h1>
  <div class="frise" aria-hidden="true"></div>
  <div class="talk">
    {#each bubbles as b, i (i)}
      <div class="bub {b.who}" style:animation-delay="{i * 0.45}s">
        <span class="who">{b.who === 'boss' ? name : 'Barza'}</span>
        <span lang={getTargetLang()} class="ro"><Cible text={b.ro} /></span>
        <span class="fr">{b.fr}</span>
        <button class="ear" aria-label={t('defiDialogue.ecouter')} onclick={() => speakTarget(b.ro)}>
          <SonIcone size={16} />
        </button>
      </div>
    {/each}
  </div>
  <div class="grow"></div>
  <div class="foot">
    <div class="barza"><Cigogne humeur={sup ? 'fiere' : 'surprise'} taille={92} /></div>
    <button class="btn block go braise" onclick={onstart}>{t('defiDialogue.auCombat')}</button>
  </div>
</div>

<style>
  .defi { position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column; gap: 6px; padding: 14px 20px calc(18px + env(safe-area-inset-bottom)); overflow-y: auto;
    background: radial-gradient(120% 60% at 80% 18%, color-mix(in srgb, var(--accent) 22%, var(--bg)) 0%, var(--bg) 60%); color: var(--text); }
  .defi.sup { background: radial-gradient(120% 60% at 80% 18%, color-mix(in srgb, var(--ocre) 24%, var(--bg)) 0%, var(--bg) 62%); }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .kick { font-size: 13px; font-weight: 700; color: var(--accent); }
  .sup .kick { color: var(--ocre); }
  .skip { min-height: 44px; padding: 0 4px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
  .boss { position: relative; display: flex; justify-content: flex-end; padding-right: 10px; }
  .halo { position: absolute; right: 8px; top: 10px; width: 170px; height: 170px; border-radius: 50%; background: color-mix(in srgb, var(--accent) 16%, transparent); filter: blur(6px); }
  .sup .halo { background: color-mix(in srgb, var(--ocre) 18%, transparent); }
  .px { image-rendering: pixelated; position: relative; }
  .bob { animation: bob 1.6s ease-in-out infinite; transform-origin: 50% 100%; }
  h1 { margin: 0; text-align: right; font-size: 28px; font-weight: 700; color: var(--accent); }
  .sup h1 { color: var(--ocre); }
  .talk { display: flex; flex-direction: column; gap: 10px; padding-top: 6px; }
  .bub { position: relative; max-width: 270px; padding: 10px 14px; border-radius: 18px; display: flex; flex-direction: column; gap: 2px; background: var(--surface); color: var(--text); box-shadow: inset 0 0 0 1px var(--line);
    opacity: 0; animation: pop .35s ease-out forwards; }
  .bub.boss { align-self: flex-start; border-bottom-left-radius: 4px; }
  .bub.barza { align-self: flex-end; border-bottom-right-radius: 4px; background: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
  .who { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .ro { font-size: 18px; font-weight: 700; padding-right: 26px; }
  .fr { font-size: 13px; color: var(--text-2); }
  .ear { position: absolute; right: 6px; top: 6px; width: 32px; height: 32px; display: grid; place-items: center; background: none; border: 0; color: var(--text-2); cursor: pointer; }
  .grow { flex: 1; min-height: 12px; }
  .foot { display: flex; align-items: flex-end; gap: 12px; }
  .barza { flex: none; }
  .go { min-height: 60px; font-family: var(--font-title); font-size: 20px; font-weight: 700; }
  @keyframes bob { 50% { transform: translateY(-3%); } }
  @keyframes pop { from { opacity: 0; transform: translateY(8px) scale(.97); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .bob { animation: none; } .bub { animation: none; opacity: 1; } }
</style>
