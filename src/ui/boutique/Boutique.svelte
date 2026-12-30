<script lang="ts">
  // M8 · Boutique (maquette M8-boutique, lot 12, validée) : solde, vente du jour, rayons, objets en pixel art.
  import { t } from '../../i18n'
  import type { MessageKey } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { CATALOGUE, priceOf, type Objet } from '../../engine/boutique'
  import SubHead from '../progress/SubHead.svelte'
  import Leu from '../lei/Leu.svelte'
  import Icone from './Icone.svelte'
  import { RAYONS, shopLive } from './store'

  const shop = shopLive()
  let rayon = $state<(typeof RAYONS)[number]>('tout')
  const rayLabel = (r: (typeof RAYONS)[number]) => t(`boutique.rayon.${r}` as MessageKey)
  let items = $derived(CATALOGUE.filter((o) => rayon === 'tout' || o.rayon === rayon))
  const href = (o: Objet) => `#/profil/boutique/${encodeURIComponent(o.id)}`
</script>

<section class="shop">
  <div class="top">
    <SubHead over={t('voyage.profil')} title={t('boutique.titre')} />
    {#if $shop}<span class="bal" aria-label={t('boutique.soldeAria', { n: $shop.balance })}><Leu size={18} />{$shop.balance.toLocaleString(localeOf())}</span>{/if}
  </div>

  <div class="chips" role="tablist" aria-label={t('boutique.rayonsAria')}>
    {#each RAYONS as r}
      <button role="tab" aria-selected={rayon === r} class="chip" class:on={rayon === r} onclick={() => (rayon = r)}>{rayLabel(r)}</button>
    {/each}
  </div>

  {#if $shop}
    {#if $shop.sale && rayon === 'tout'}
      {@const s = $shop.sale}
      <a class="sale" href={href(s)}>
        <Icone objet={s} size={44} />
        <span class="stxt"><span class="lab">{t('boutique.venteDuJour')}</span><b>{s.nom}</b>
          <span class="price"><s>{s.prix}</s> <Leu size={14} /> {priceOf(s, s)}</span></span>
        <span class="muted s12 r">{t('boutique.changeDemain')}<br />{t('boutique.changeDemain2')}</span>
      </a>
    {/if}
    {#if $shop.wish && rayon === 'tout'}
      {@const w = $shop.wish}
      {@const p = priceOf(w, $shop.sale)}
      <a class="card wish" href={href(w)}>
        <span class="s14"><b>{t('boutique.souhait')}</b> {w.nom}</span>
        <span class="bar" aria-hidden="true"><span style:width="{Math.min(100, ($shop.balance / p) * 100)}%"></span></span>
        <span class="muted s12">{$shop.balance >= p ? t('boutique.peutAcheter') : t('boutique.encore', { n: p - $shop.balance })}</span>
      </a>
    {/if}
    {#snippet tile(o: Objet)}
      {@const owned = o.id !== 'gel' && $shop!.owned.has(o.id)}
      {@const p = priceOf(o, $shop!.sale)}
      <a class="card item" href={href(o)}>
        <Icone objet={o} size={48} />
        <span class="nom" lang={o.lang}>{o.nom}</span>
        {#if owned}<span class="acquis">{t('boutique.acquis')}</span>
        {:else}<span class="p" class:cher={p > $shop!.balance}><Leu size={14} />{p.toLocaleString(localeOf())}</span>{/if}
      </a>
    {/snippet}
    {#if rayon === 'tout'}
      <!-- Audit UX/UI (P3) : un rayon par catégorie, qui défile sur le côté, au lieu d'une seule grille de 33 tuiles. -->
      {#each RAYONS.filter((r) => r !== 'tout') as r (r)}
        {@const list = CATALOGUE.filter((o) => o.rayon === r)}
        {#if list.length}
          <div class="shelf-h"><h2>{rayLabel(r)}</h2><button class="all" onclick={() => (rayon = r)}>{t('boutique.toutVoir')}</button></div>
          <div class="shelf" class:fit={list.length <= 3}>{#each list as o (o.id)}{@render tile(o)}{/each}</div>
        {/if}
      {/each}
    {:else}
      <div class="grid">{#each items as o (o.id)}{@render tile(o)}{/each}</div>
    {/if}
    <p class="muted s12 note">{t('boutique.note')}</p>
  {/if}
</section>

<style>
  .shop { display: flex; flex-direction: column; gap: 12px; }
  .top { position: relative; }
  .bal { position: absolute; right: 0; top: 6px; display: inline-flex; align-items: center; gap: 6px; background: var(--surface); border: 0; border-radius: 999px; padding: 6px 12px; font-weight: 700; color: var(--ocre); font-size: 15px; }
  .chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
  .chip { flex: none; min-height: 44px; border: 0; border-radius: 999px; padding: 0 14px; background: var(--surface); font-size: 14px; font-weight: 600; cursor: pointer; }
  .chip.on { background: var(--accent); color: var(--bg); }
  .sale { display: flex; align-items: center; gap: 12px; background: var(--surface-2); border: 0; border-radius: var(--radius-s); padding: 12px 14px; color: var(--text); text-decoration: none; }
  .stxt { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .lab { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .price { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 700; color: var(--ocre); }
  .price s { color: var(--text-2); font-weight: 400; }
  .r { text-align: right; }
  .wish { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; color: var(--text); text-decoration: none; }
  .bar { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .shelf-h { display: flex; align-items: baseline; justify-content: space-between; margin-top: 8px; }
  .shelf-h h2 { margin: 0; font-size: 17px; font-weight: 700; }
  .all { background: none; border: 0; padding: 0 0 0 12px; min-height: 44px; color: var(--text-2); font-size: 14px; font-weight: 600; cursor: pointer; }
  .shelf { display: grid; grid-auto-flow: column; grid-auto-columns: 112px; gap: 8px; overflow-x: auto; margin: 0 -16px; padding: 2px 16px 10px; scroll-padding-inline: 16px; scroll-snap-type: x mandatory; scrollbar-width: none; }
  /* Rayon de 3 objets ou moins : il tient en entier, sans déborder du bord de l'écran. */
  .shelf.fit { grid-auto-columns: calc((100% - 16px) / 3); overflow-x: visible; }
  .shelf > :global(*) { scroll-snap-align: start; }
  .item { padding: 10px 6px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--text); text-decoration: none; min-height: 44px; }
  .nom { font-size: 13px; font-weight: 600; line-height: 1.2; max-width: 100%; overflow-wrap: break-word; hyphens: auto; }
  .p { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 700; color: var(--ocre); }
  .p.cher { color: var(--text-2); }
  .acquis { font-size: 12px; font-weight: 700; color: var(--juste); }
  .s12 { font-size: 12px; }
  .s14 { font-size: 14px; }
  .note { margin: 0; }
</style>
