<script lang="ts">
  // Contenu d'un coffre ouvert : une carte par objet, révélées l'une après l'autre (v0.38). L'objet rare est en dernier, sur une carte
  // d'or brossé avec étincelles et reflet (choix de Léo, 2026-12-17). L'accessoire garde un cercle ocre, sans pastille « Rare ».
  import { t } from '../../i18n'
  import { BY_ID } from '../../engine/boutique'
  import { lootOrder, OBJETS, RARES, type ChestContent, type ObjetId } from '../../engine/objets'
  import { objetIcon } from '../coeurs/store'
  import Icone from '../boutique/Icone.svelte'
  import Leu from '../lei/Leu.svelte'

  let { content }: { content: ChestContent } = $props()
  const acc = $derived(content.accessoire ? BY_ID.get(content.accessoire) : undefined)
  const objets = $derived<ObjetId[]>(lootOrder(content))
  const nOrd = $derived(objets.filter((k) => !RARES.includes(k)).length)
  // Ordinaires, lei, gel, accessoire (0,4 s d'écart), puis les rares.
  const step = (i: number) => `animation-delay:${Math.min(i, 5) * 0.4}s`
  const nAutres = $derived(nOrd + (content.lei ? 1 : 0) + (acc ? 1 : 0) + (content.gel ? 1 : 0))
</script>

<div class="list">
  {#each objets.filter((k) => !RARES.includes(k)) as id, i}
    <div class="it" style={step(i)}>
      <img class="px" src={objetIcon(id)} alt="" width="34" height="34" />
      <span class="t"><b>{OBJETS[id].nom}</b><span class="muted">{OBJETS[id].effet} {t('lootList.range')}</span></span>
    </div>
  {/each}
  {#if content.lei}
    <div class="it" style={step(nOrd)}><Leu size={34} /><span class="t"><b>{t('lootList.lei', { n: content.lei })}</b><span class="muted">{t('lootList.boutique')}</span></span></div>
  {/if}
  {#if acc}
    <div class="it acc" style={step(nOrd + (content.lei ? 1 : 0))}><Icone objet={acc} size={34} /><span class="t"><b>{t('lootList.accessoire', { nom: acc.nom })}</b><span class="muted">{t('lootList.vestiaire')}</span></span></div>
  {/if}
  {#if content.gel}
    <div class="it" data-gel role="button" tabindex="0" style={step(nAutres - 1)}><Icone objet={{ icone: 'gel' }} size={34} /><span class="t"><b>{t('lootList.gel')}</b><span class="muted">{t('lootList.gelRange')}</span></span></div>
  {/if}
  {#each objets.filter((k) => RARES.includes(k)) as id, i}
    <div class="it gold" data-rare style={step(nAutres + i)}>
      <img class="tw" style="left:44%;top:3px" src={objetIcon('etincelle')} alt="" />
      <img class="tw" style="right:8px;top:6px;animation-delay:.7s" src={objetIcon('etincelle')} alt="" />
      <img class="tw" style="left:6px;bottom:3px;animation-delay:1.3s" src={objetIcon('etincelle')} alt="" />
      <img class="px" src={objetIcon(id)} alt="" width="34" height="34" />
      <span class="t"><b>{OBJETS[id].nom}</b><span class="muted">{OBJETS[id].effet} {t('lootList.range')}</span></span>
    </div>
  {/each}
</div>

<style>
  .list { display: flex; flex-direction: column; gap: 8px; width: 100%; }
  .it { display: flex; align-items: center; gap: 12px; background: var(--surface); border-radius: 14px; padding: 10px 12px; text-align: left; position: relative; overflow: hidden; animation: up .45s cubic-bezier(.2, 1.2, .4, 1) both; }
  .it.acc { background: color-mix(in srgb, var(--ocre) 18%, var(--surface)); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ocre) 70%, transparent); }
  .px { image-rendering: pixelated; flex: none; }
  .t { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .t b { font-size: 15px; }
  .muted { font-size: 13px; line-height: 1.3; color: var(--text-2); }
  /* Carte d'or brossé (G2) : métal rayé, bord clair, étincelles pixel, reflet toutes les 4,5 s. */
  .gold { background: repeating-linear-gradient(90deg, rgba(255, 255, 255, .08) 0 1px, transparent 1px 3px), linear-gradient(160deg, #f3d37a, #c99a46 50%, #f0cf78); color: #2a1a08; box-shadow: inset 0 0 0 2px #fff3c4, 0 0 22px rgba(255, 214, 120, .55); }
  .gold .muted { color: #4a3210; }
  .gold .t b::after { content: 'Rare'; font-size: 12px; font-weight: 800; margin-left: 8px; padding: 2px 8px; border-radius: 99px; background: #3a2408; color: #ffe9a8; vertical-align: 1px; }
  .gold::after { content: ''; position: absolute; top: -20%; bottom: -20%; left: -40%; width: 30%; background: linear-gradient(100deg, transparent, rgba(255, 255, 255, .8), transparent); transform: skewX(-18deg); pointer-events: none; animation: sweep 4.5s ease-in-out .6s infinite; }
  .tw { position: absolute; width: 14px; height: 14px; opacity: 0; image-rendering: pixelated; animation: twk 2.2s ease-in-out infinite; }
  @keyframes up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  @keyframes sweep { 0% { left: -45%; } 22%, 100% { left: 135%; } }
  @keyframes twk { 0%, 100% { opacity: 0; transform: scale(.3); } 50% { opacity: 1; transform: scale(1); } }
  @media (prefers-reduced-motion: reduce) { .it { animation: none; } .gold::after { display: none; } .tw { animation: none; opacity: 0; } }
  :global(.reduce-motion) .it { animation: none; }
  :global(.reduce-motion) .gold::after { display: none; }
  :global(.reduce-motion) .tw { animation: none; opacity: 0; }
</style>
