<script lang="ts">
  // M8 · Boutique (maquette M8-boutique, lot 12, validée) : solde, vente du jour, rayons, objets en pixel art.
  import { CATALOGUE, priceOf, type Objet } from '../../engine/boutique'
  import SubHead from '../progress/SubHead.svelte'
  import Leu from '../lei/Leu.svelte'
  import Icone from './Icone.svelte'
  import { RAYONS, shopLive } from './store'

  const shop = shopLive()
  let rayon = $state<(typeof RAYONS)[number]['id']>('tout')
  let items = $derived(CATALOGUE.filter((o) => rayon === 'tout' || o.rayon === rayon))
  const href = (o: Objet) => `#/profil/boutique/${encodeURIComponent(o.id)}`
</script>

<section class="shop">
  <div class="top">
    <SubHead over="Profil" title="Boutique" />
    {#if $shop}<span class="bal" aria-label="Solde : {$shop.balance} lei"><Leu size={18} />{$shop.balance.toLocaleString('fr-FR')}</span>{/if}
  </div>

  <div class="chips" role="tablist" aria-label="Rayons">
    {#each RAYONS as r}
      <button role="tab" aria-selected={rayon === r.id} class="chip" class:on={rayon === r.id} onclick={() => (rayon = r.id)}>{r.label}</button>
    {/each}
  </div>

  {#if $shop}
    {#if $shop.sale && rayon === 'tout'}
      {@const s = $shop.sale}
      <a class="sale" href={href(s)}>
        <Icone objet={s} size={44} />
        <span class="stxt"><span class="lab">Vente du jour</span><b>{s.nom}</b>
          <span class="price"><s>{s.prix}</s> <Leu size={14} /> {priceOf(s, s)}</span></span>
        <span class="muted s12 r">change<br />demain</span>
      </a>
    {/if}
    {#if $shop.wish && rayon === 'tout'}
      {@const w = $shop.wish}
      {@const p = priceOf(w, $shop.sale)}
      <a class="card wish" href={href(w)}>
        <span class="s14"><b>Souhait :</b> {w.nom}</span>
        <span class="bar" aria-hidden="true"><span style:width="{Math.min(100, ($shop.balance / p) * 100)}%"></span></span>
        <span class="muted s12">{$shop.balance >= p ? 'Tu peux l’acheter !' : `Encore ${p - $shop.balance} lei`}</span>
      </a>
    {/if}
    <div class="grid">
      {#each items as o (o.id)}
        {@const owned = o.id !== 'gel' && $shop.owned.has(o.id)}
        {@const p = priceOf(o, $shop.sale)}
        <a class="card item" href={href(o)}>
          <Icone objet={o} size={48} />
          <span class="nom" lang={o.lang}>{o.nom}</span>
          {#if owned}<span class="acquis">Acquis</span>
          {:else}<span class="p" class:cher={p > $shop.balance}><Leu size={14} />{p.toLocaleString('fr-FR')}</span>{/if}
        </a>
      {/each}
    </div>
    <p class="muted s12 note">Les accessoires gagnés en jouant (voyage, exploits) ne s’achètent pas : ils t’attendent au vestiaire.</p>
  {/if}
</section>

<style>
  .shop { display: flex; flex-direction: column; gap: 12px; }
  .top { position: relative; }
  .bal { position: absolute; right: 0; top: 6px; display: inline-flex; align-items: center; gap: 6px; background: var(--surface); border: 1px solid var(--ocre); border-radius: 999px; padding: 6px 12px; font-weight: 700; color: var(--ocre); font-size: 15px; }
  .chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
  .chip { flex: none; min-height: 40px; border: 1px solid var(--line); border-radius: 999px; padding: 0 14px; background: var(--surface); font-size: 14px; font-weight: 600; cursor: pointer; }
  .chip.on { background: var(--accent); border-color: var(--accent); color: var(--bg); }
  .sale { display: flex; align-items: center; gap: 12px; background: var(--surface-2); border: 1px solid var(--ocre); border-radius: var(--radius-s); padding: 12px 14px; color: var(--text); text-decoration: none; }
  .stxt { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .lab { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--ocre); }
  .price { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 700; color: var(--ocre); }
  .price s { color: var(--text-2); font-weight: 400; }
  .r { text-align: right; }
  .wish { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; color: var(--text); text-decoration: none; }
  .bar { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .item { padding: 10px 6px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--text); text-decoration: none; min-height: 44px; }
  .nom { font-size: 13px; font-weight: 600; line-height: 1.2; }
  .p { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 700; color: var(--ocre); }
  .p.cher { color: var(--text-2); }
  .acquis { font-size: 12px; font-weight: 700; color: var(--juste); }
  .s12 { font-size: 12px; }
  .s14 { font-size: 14px; }
  .note { margin: 0; }
</style>
