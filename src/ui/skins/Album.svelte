<script lang="ts">
  // Album des fêtes (v0.37, VALIDÉ par Léo le 2026-12-17) : les skins portés jusqu'au bout restent en souvenir. Les skins
  // pas encore gagnés sont des silhouettes « à gagner », sans grisé triste. Chaque fête redonne ses skins l'année suivante.
  import SubHead from '../progress/SubHead.svelte'
  import { FETES } from '../../db/fetes-data'
  import { SKIN_DEFS } from '../../db/objets-data'
  import { occurrencesBetween } from '../../engine/fetes'
  import { OBJETS } from '../../engine/objets'
  import { albumState, skinsOf, skinsOfFete, SKIN_USES } from '../../engine/skins'
  import { inventoryLive } from '../objets/session.svelte'
  import { dayMonth, feteIcon, fetesLive } from '../fetes/store'
  import { skinIcon } from './store'

  const ctx = fetesLive()
  let st = $derived(skinsOf($inventoryLive.skins))
  const today = new Date()
  const next = $derived(new Map(occurrencesBetween(FETES, today, new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()), $ctx?.birthday).reverse().map((o) => [o.fete.id, o.date])))
  const fetes = $derived(FETES.filter((f) => skinsOfFete(SKIN_DEFS, f.id).length))
  let portes = $derived(new Set(st.album.map((a) => a.id)).size)
</script>

<section class="album">
  <SubHead over="Profil" title="Album des fêtes" back="#/profil/coeurs" />
  <p class="muted s14 intro">Les skins que tu as portés jusqu’au bout : {portes} sur {SKIN_DEFS.length}. Chaque fête réussie donne 3 skins, et la même fête les redonne l’année suivante.</p>
  {#each fetes as f (f.id)}
    {@const d = next.get(f.id)}
    <div class="fh"><img class="px" src={feteIcon(f.icone)} alt="" width="24" height="24" /><b lang="ro">{f.ro}</b><span class="muted s13">· {f.fr}</span></div>
    <div class="grid">
      {#each skinsOfFete(SKIN_DEFS, f.id) as s (s.id)}
        {@const a = albumState(st, s)}
        <div class="cell" class:sil={a.kind === 'a-gagner'}>
          <img class="px" src={skinIcon(s.id)} alt={a.kind === 'a-gagner' ? `Skin à gagner pour ${OBJETS[s.objet].nom}` : s.fr} width="40" height="40" />
          <b lang="ro">{a.kind === 'a-gagner' ? OBJETS[s.objet].nom : s.ro}</b>
          <span class="muted">
            {#if a.kind === 'fini'}porté {SKIN_USES} fois · {a.years.join(', ')}
            {:else if a.kind === 'porte'}porté en ce moment · {a.left} sur {SKIN_USES}
            {:else if a.kind === 'attente'}dans ton sac
            {:else}à gagner{d ? ` le ${f.id === 'anniversaire' ? 'jour de ton anniversaire' : dayMonth(d)}` : ''}{/if}
          </span>
        </div>
      {/each}
    </div>
  {/each}
</section>

<style>
  .album { display: flex; flex-direction: column; gap: 10px; }
  .intro { margin: 0; }
  .fh { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .cell { background: var(--surface); border-radius: 12px; padding: 10px 6px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 13px; line-height: 1.3; }
  .cell b { font-size: 13px; }
  .sil img { filter: brightness(0) invert(.25) sepia(.4); opacity: .8; }
  .sil b { color: var(--text-2); font-weight: 600; }
  .px { image-rendering: pixelated; }
  .muted { color: var(--text-2); }
  .s13 { font-size: 13px; } .s14 { font-size: 14px; }
</style>
