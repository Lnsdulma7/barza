<script lang="ts">
  // H6 / O4 / N7 · Cœurs et objets : coffres pas encore ouverts, objets bonus rangés par famille (v0.16.3), potions à boire ici.
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { onMount } from 'svelte'
  import SubHead from '../progress/SubHead.svelte'
  import CoeursLigne from './CoeursLigne.svelte'
  import { regles } from '../../engine/hearts'
  import { heartsLive, hhmm, objetIcon } from './store'
  import { inventoryLive } from '../objets/session.svelte'
  import { drink, syncChests } from '../../db/objets-data'
  import { absorb } from '../objets/absorb'
  import { chestLabel, chestOrigin, count, OBJET_FAMILLES, OBJETS, RARES } from '../../engine/objets'
  import { feedback } from '../sfx'
  import { applySkinNow, SKIN_BY_ID } from '../../db/objets-data'
  import { usesLeft, SKIN_USES } from '../../engine/skins'
  import { lookOf, skinIcon } from '../skins/store'

  const { base, max } = regles()
  let h = $derived($heartsLive)
  let inv = $derived($inventoryLive)
  let busy = $state(false)
  let msg = $state('')
  let garde = $derived(inv.skins?.garde ?? [])

  onMount(() => { void syncChests() })

  async function boire(k: 'potion' | 'potion-verte', e?: Event) {
    if (busy) return
    busy = true
    const from = e?.currentTarget as Element | undefined
    const src = lookOf(inv, k)
    const n = await drink(k)
    busy = false
    if (n !== undefined) {
      void absorb(k, from, '.sac .ligne', src)
      feedback('objectif')
      msg = t('sac.bue', { nom: OBJETS[k].nom, n })
    }
  }
</script>

<section class="sac">
  <SubHead over={t('voyage.profil')} title={t('sac.titre')} />
  {#if h}
    <div class="card top">
      <CoeursLigne count={h.count} size={22} />
      <span class="muted s13">{[h.count > base ? t('sac.bonus', { n: h.count }) : t('sac.surBase', { n: h.count, base }), h.nextAt ? t('sac.prochain', { heure: hhmm(h.nextAt) }) : '', h.count <= 0 ? t('sac.essais', { n: h.tries }) : ''].filter(Boolean).join(' · ')}</span>
    </div>
  {/if}
  {#if msg}<p class="ok s13" role="status">{msg}</p>{/if}
  {#each inv.coffres as c (c.key)}
    <div class="card obj">
      <span class="ico"><img src={objetIcon('coffre')} alt="" width="30" height="30" /></span>
      <span class="txt"><b>{chestLabel(c)}</b><span class="s13">{t('sac.pasOuvert', { origine: chestOrigin(c) })}</span></span>
      <a class="btn primary act braise" data-fx="recompense" href={`#/profil/coffre/${encodeURIComponent(c.key)}`}>{t('sac.ouvrir')}</a>
    </div>
  {/each}
  {#if garde.length}
    <h2 class="fam">{t('sac.skins')}</h2>
    <div class="garde">
      {#each garde as g (g.id)}
        {@const d = SKIN_BY_ID.get(g.id)}
        {#if d}
          <div class="wcard">
            <img src={skinIcon(g.id)} alt="" width="40" height="40" />
            <span class="s13"><b lang={getTargetLang()}>{d.ro}</b><br /><span class="muted">{t('sac.pourObjet', { objet: OBJETS[d.objet].nom, n: usesLeft(g), total: SKIN_USES })}</span></span>
            <button class="tog" onclick={() => applySkinNow(g.id)}>{t('sac.appliquer')}</button>
          </div>
        {/if}
      {/each}
    </div>
  {/if}
  {#each OBJET_FAMILLES as f (f.titre)}
    <h2 class="fam">{f.titre}</h2>
    {#each f.ids as id (id)}
      {@const n = count(inv, id)}
      {@const w = inv.skins?.worn?.[id]}
      <div class="card obj" class:off={n === 0}>
        <span class="ico"><img src={lookOf(inv, id)} alt="" width="30" height="30" /></span>
        <span class="txt"><b>{OBJETS[id].nom} <span class="ocre">×{n}</span>{#if RARES.includes(id)}<span class="pill">{t('sac.rare')}</span>{/if}</b>
          {#if w}
            <span class="sk"><span lang={getTargetLang()}>{SKIN_BY_ID.get(w.id)?.ro}</span>{t('sac.skinDeFete')}</span>
            <span class="pips" role="img" aria-label={t('sac.pips', { n: usesLeft(w), total: SKIN_USES })}>{#each Array(SKIN_USES) as _, i}<i class:f={i < usesLeft(w)}></i>{/each}</span>
          {:else}
            <span class="s13">{OBJETS[id].effet}</span>
          {/if}
        </span>
        {#if (id === 'potion' || id === 'potion-verte') && n > 0 && h && h.count >= 1 && h.count < max}
          <button class="btn primary act" disabled={busy} onclick={(e) => boire(id as 'potion' | 'potion-verte', e)}>{t('sac.boire')}</button>
        {/if}
      </div>
    {/each}
  {/each}
  <a class="card album" href="#/profil/album"><span class="txt"><b>{t('sac.album')}</b><span class="s13 muted">{t('sac.albumSous')}</span></span><span class="chev" aria-hidden="true">›</span></a>
</section>

<style>
  .sac { display: flex; flex-direction: column; gap: 10px; }
  .top { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding: 12px 14px; }
  .obj { display: flex; gap: 12px; align-items: center; padding: 12px 14px; }
  .obj.off .txt { opacity: .55; }
  .ico { width: 48px; height: 48px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .txt { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
  .txt b { font-size: 15px; }
  .act { flex: none; padding: 8px 14px; min-height: 0; width: auto; text-decoration: none; }
  .ocre { color: var(--ocre); }
  /* Étiquette « Rare » (v0.38) : la même pastille que dans la liste des gains, visible aussi à ×0. */
  .pill { font-size: 12px; font-weight: 800; margin-left: 8px; padding: 2px 8px; border-radius: 99px; background: var(--ocre); color: #2a1a08; vertical-align: 1px; }
  .ok { margin: 0; color: var(--ocre); }
  .s13 { font-size: 13px; line-height: 1.4; }
  .sk { font-size: 12px; font-weight: 700; color: var(--ocre); }
  .pips { display: flex; gap: 3px; margin-top: 2px; }
  .pips i { width: 9px; height: 9px; border-radius: 2px; background: var(--line); }
  .pips i.f { background: var(--ocre); }
  .garde { display: flex; gap: 10px; overflow-x: auto; padding: 2px 2px 6px; }
  .wcard { flex: none; width: 124px; background: var(--surface); border-radius: 14px; padding: 10px; text-align: center; display: flex; flex-direction: column; gap: 6px; align-items: center; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ocre) 45%, transparent); }
  .wcard img { image-rendering: pixelated; }
  .tog { min-height: 40px; padding: 0 12px; border-radius: 10px; border: 0; background: var(--ocre); color: #24160f; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
  .muted { color: var(--text-2); }
  .album { display: flex; align-items: center; gap: 12px; padding: 14px; margin-top: 8px; color: var(--text); text-decoration: none; }
  .chev { font-size: 22px; color: var(--text-2); }
  .fam { margin: 14px 0 0; font-size: 17px; font-weight: 700; color: var(--text); }
</style>
