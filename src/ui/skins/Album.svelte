<script lang="ts">
  // Album des fêtes (v0.37, VALIDÉ par Léo le 2026-12-17) : les skins portés jusqu'au bout restent en souvenir. Les skins
  // pas encore gagnés sont des silhouettes « à gagner », sans grisé triste. Chaque fête redonne ses skins l'année suivante.
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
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
  // Seuls les skins du monde courant comptent : ceux de l'autre monde sont gardés mais pas affichés ici.
  let portes = $derived(new Set(st.album.map((a) => a.id).filter((id) => SKIN_DEFS.some((d) => d.id === id))).size)
</script>

<section class="album">
  <SubHead over={t('album.over')} title={t('album.titre')} back="#/profil/coeurs" />
  <p class="muted s14 intro">{t('album.intro', { portes, total: SKIN_DEFS.length })}</p>
  {#each fetes as f (f.id)}
    {@const d = next.get(f.id)}
    <div class="fh"><img class="px" src={feteIcon(f.icone)} alt="" width="24" height="24" /><b lang={getTargetLang()}>{f.ro}</b><span class="muted s13">· {f.fr}</span></div>
    <div class="grid">
      {#each skinsOfFete(SKIN_DEFS, f.id) as s (s.id)}
        {@const a = albumState(st, s)}
        <div class="cell" class:sil={a.kind === 'a-gagner'}>
          <img class="px" src={skinIcon(s.id)} alt={a.kind === 'a-gagner' ? t('album.aGagnerAlt', { nom: OBJETS[s.objet].nom }) : s.fr} width="40" height="40" />
          <b lang={getTargetLang()}>{a.kind === 'a-gagner' ? OBJETS[s.objet].nom : s.ro}</b>
          <span class="muted">
            {#if a.kind === 'fini'}{t('album.fini', { n: SKIN_USES, annees: a.years.join(', ') })}
            {:else if a.kind === 'porte'}{t('album.porte', { left: a.left, n: SKIN_USES })}
            {:else if a.kind === 'attente'}{t('album.attente')}
            {:else}{d ? t('album.aGagnerLe', { quand: f.id === 'anniversaire' ? t('album.anniversaire') : dayMonth(d) }) : t('album.aGagner')}{/if}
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
