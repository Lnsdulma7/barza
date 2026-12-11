<script lang="ts">
  // H6 / O4 · Cœurs et objets : coffres pas encore ouverts, objets bonus avec leur nombre, potion à boire ici.
  import { onMount } from 'svelte'
  import SubHead from '../progress/SubHead.svelte'
  import CoeursLigne from './CoeursLigne.svelte'
  import { heartsLive, hhmm, objetIcon } from './store'
  import { inventoryLive } from '../objets/session.svelte'
  import { drink, syncChests } from '../../db/objets-data'
  import { count, type ObjetId } from '../../engine/objets'
  import { feedback } from '../sfx'

  const OBJETS: { id: ObjetId; nom: string; effet: string }[] = [
    { id: 'potion', nom: 'Potion violette', effet: '+3 cœurs, si tu en as encore au moins 1.' },
    { id: 'plume', nom: 'Plume de résurrection', effet: 'Proposée quand tu n’as plus de cœurs.' },
    { id: 'bouclier', nom: 'Bouclier', effet: 'Se lève en début d’exercice : aucun cœur perdu jusqu’à la fin.' },
    { id: 'lanterne', nom: 'Lanterne', effet: 'Pendant une question : 2 propositions écartées (ou la 1re lettre). Note plafonnée à A.' },
    { id: 'fer', nom: 'Fer à cheval', effet: 'À armer pendant un exercice : annule ta prochaine erreur.' },
  ]
  let h = $derived($heartsLive)
  let inv = $derived($inventoryLive)
  let busy = $state(false)
  let msg = $state('')

  onMount(() => { void syncChests() })

  async function boire() {
    if (busy) return
    busy = true
    const n = await drink('potion')
    busy = false
    if (n !== undefined) {
      feedback('objectif')
      msg = `Potion bue : ${n} cœurs.`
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
  {#each OBJETS as o (o.id)}
    {@const n = count(inv, o.id)}
    <div class="card obj" class:off={n === 0}>
      <span class="ico"><img src={objetIcon(o.id)} alt="" width="30" height="30" /></span>
      <span class="txt"><b>{o.nom} <span class="ocre">×{n}</span></b><span class="s13">{o.effet}</span></span>
      {#if o.id === 'potion' && n > 0 && h && h.count >= 1 && h.count < 10}
        <button class="btn primary act" disabled={busy} onclick={boire}>Boire</button>
      {/if}
    </div>
  {/each}
  <p class="muted s13 note">Les objets se gagnent contre les boss et dans les coffres (1re victoire contre un boss, chaque étape du voyage, tous les 7 jours de série). Au-delà de 5 cœurs : jeu du jour (+1) et objets, jusqu’à 10. Les révisions ne coûtent jamais de cœur.</p>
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
  .note { margin: 4px 0 0; }
</style>
