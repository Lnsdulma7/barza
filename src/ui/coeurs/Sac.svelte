<script lang="ts">
  // H6 / O4 / N7 · Cœurs et objets : coffres pas encore ouverts, objets bonus rangés par famille (v0.16.3), potions à boire ici.
  import { onMount } from 'svelte'
  import SubHead from '../progress/SubHead.svelte'
  import CoeursLigne from './CoeursLigne.svelte'
  import { heartsLive, hhmm, objetIcon } from './store'
  import { inventoryLive } from '../objets/session.svelte'
  import { drink, syncChests } from '../../db/objets-data'
  import { absorb } from '../objets/absorb'
  import { count, OBJET_FAMILLES, OBJETS } from '../../engine/objets'
  import { feedback } from '../sfx'

  let h = $derived($heartsLive)
  let inv = $derived($inventoryLive)
  let busy = $state(false)
  let msg = $state('')

  onMount(() => { void syncChests() })

  async function boire(k: 'potion' | 'potion-verte', e?: Event) {
    if (busy) return
    busy = true
    const from = e?.currentTarget as Element | undefined
    const n = await drink(k)
    busy = false
    if (n !== undefined) {
      void absorb(k, from, '.sac .ligne')
      feedback('objectif')
      msg = `${OBJETS[k].nom} bue : ${n} cœur${n > 1 ? 's' : ''}.`
    }
  }
</script>

<section class="sac">
  <SubHead over="Profil" title="Cœurs et objets" />
  {#if h}
    <div class="card top">
      <CoeursLigne count={h.count} size={22} />
      <span class="muted s13">{h.count > 5 ? `${h.count} cœurs, bonus compris` : `${h.count} sur 5`}{h.nextAt ? ` · +1 à ${hhmm(h.nextAt)}` : ''}{h.count <= 0 ? ` · ${h.tries} essai${h.tries > 1 ? 's' : ''} de récupération aujourd’hui` : ''}</span>
    </div>
  {/if}
  {#if msg}<p class="ok s13" role="status">{msg}</p>{/if}
  {#each inv.coffres as c (c.key)}
    <div class="card obj">
      <span class="ico"><img src={objetIcon('coffre')} alt="" width="30" height="30" /></span>
      <span class="txt"><b>{c.label}</b><span class="s13">{c.origin}. Pas encore ouvert.</span></span>
      <a class="btn primary act" href={`#/profil/coffre/${encodeURIComponent(c.key)}`}>Ouvrir</a>
    </div>
  {/each}
  {#each OBJET_FAMILLES as f (f.titre)}
    <h2 class="fam">{f.titre}</h2>
    {#each f.ids as id (id)}
      {@const n = count(inv, id)}
      <div class="card obj" class:off={n === 0}>
        <span class="ico"><img src={objetIcon(id)} alt="" width="30" height="30" /></span>
        <span class="txt"><b>{OBJETS[id].nom} <span class="ocre">×{n}</span></b><span class="s13">{OBJETS[id].effet}</span></span>
        {#if (id === 'potion' || id === 'potion-verte') && n > 0 && h && h.count >= 1 && h.count < 10}
          <button class="btn primary act" disabled={busy} onclick={(e) => boire(id as 'potion' | 'potion-verte', e)}>Boire</button>
        {/if}
      </div>
    {/each}
  {/each}
</section>

<style>
  .sac { display: flex; flex-direction: column; gap: 10px; }
  .top { display: flex; align-items: center; gap: 14px; padding: 12px 14px; }
  .obj { display: flex; gap: 12px; align-items: center; padding: 12px 14px; }
  .obj.off .txt { opacity: .55; }
  .ico { width: 48px; height: 48px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .txt { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
  .txt b { font-size: 15px; }
  .act { flex: none; padding: 8px 14px; min-height: 0; width: auto; text-decoration: none; }
  .ocre { color: var(--ocre); }
  .ok { margin: 0; color: var(--ocre); }
  .s13 { font-size: 13px; line-height: 1.4; }
  .fam { margin: 14px 0 0; font-size: 17px; font-weight: 700; color: var(--text); }
</style>
