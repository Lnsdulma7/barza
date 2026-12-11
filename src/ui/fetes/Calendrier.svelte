<script lang="ts">
  // E4 · Calendrier des fêtes (maquette E4-calendrier, lot 10) : les douze derniers mois (faites ou
  // rejouables) et les douze prochains (à venir), par mois. Une fête passée se rejoue depuis ici.
  import SubHead from '../progress/SubHead.svelte'
  import { FETES } from '../../db/fetes-data'
  import { occurrencesBetween, type Occurrence } from '../../engine/fetes'
  import { dayMonthShort, feteIcon, fetesLive } from './store'

  const ctx = fetesLive()
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

  let list = $derived.by(() => {
    if (!$ctx) return []
    const occ = occurrencesBetween(FETES, new Date(now.getFullYear() - 1, now.getMonth(), now.getDate() + 1), new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()), $ctx.birthday)
    const groups: { month: string; rows: Occurrence[] }[] = []
    for (const o of occ) {
      const month = o.date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toUpperCase())
      if (groups.at(-1)?.month !== month) groups.push({ month, rows: [] })
      groups.at(-1)!.rows.push(o)
    }
    return groups
  })
  let souvenirs = $derived($ctx ? $ctx.done.size : 0)
  let next = $derived(list.flatMap((g) => g.rows).find((o) => o.date.getTime() > today))
  const state = (o: Occurrence) => ($ctx?.done.has(o.key) ? 'faite' : o.date.getTime() > today ? 'avenir' : $ctx?.pending?.key === o.key ? 'afaire' : 'rejouable')
</script>

<section class="cal">
  <SubHead title="Calendrier des fêtes" subtitle="Fêtes moldaves et anniversaires" />
  <div class="tiles">
    <div class="tile"><b class="ocre">{souvenirs}</b><span class="muted">souvenir{souvenirs > 1 ? 's' : ''}</span></div>
    <div class="tile"><b>{FETES.length}</b><span class="muted">fêtes par an</span></div>
    <div class="tile"><b>{next ? dayMonthShort(next.date) : '–'}</b><span class="muted">prochaine</span></div>
  </div>
  <div class="card list">
    {#each list as g (g.month)}
      <span class="label">{g.month}</span>
      {#each g.rows as o (o.key)}
        {@const st = state(o)}
        {#if st === 'avenir'}
          <div class="row soon">
            <span class="ico"><img src={feteIcon(o.fete.icone)} alt="" width="30" height="30" /></span>
            <span class="r-t"><b lang="ro">{o.fete.ro}</b><span class="muted s12">{o.fete.fr} · {dayMonthShort(o.date)}</span></span>
            <span class="tag">{dayMonthShort(o.date)}</span>
          </div>
        {:else}
          <a class="row" href="#/profil/fete/{o.key}">
            <span class="ico"><img src={feteIcon(o.fete.icone)} alt="" width="30" height="30" /></span>
            <span class="r-t"><b lang="ro">{o.fete.ro}</b><span class="muted s12">{o.fete.fr} · {dayMonthShort(o.date)}</span></span>
            <span class="tag {st}">{st === 'faite' ? 'faite' : st === 'afaire' ? 'à faire' : 'rejouable'}</span>
          </a>
        {/if}
      {/each}
    {/each}
  </div>
  <p class="muted s12">Noël se fête deux fois, le 25 décembre et le 7 janvier ; les autres fêtes religieuses suivent l’ancien calendrier, comme la majorité des familles en Moldavie. Pâques change de date chaque année.</p>
</section>

<style>
  .cal { display: flex; flex-direction: column; gap: 12px; }
  .tiles { display: flex; gap: 8px; }
  .tile { flex: 1; display: flex; flex-direction: column; align-items: center; background: var(--surface-2); border-radius: 8px; padding: 8px 4px; font-size: 12px; }
  .tile b { font-family: var(--font-title); font-size: 20px; }
  .ocre { color: var(--ocre); }
  .list { padding: 0 14px 4px; display: flex; flex-direction: column; }
  .label { display: block; padding-top: 12px; font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .row { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--line); color: var(--text); text-decoration: none; min-height: 44px; }
  .soon { opacity: .55; }
  .ico { width: 40px; height: 40px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .r-t { flex: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0; font-size: 15px; }
  .r-t b { font-weight: 600; }
  .s12 { font-size: 12px; }
  .tag { font-size: 11px; font-weight: 700; color: var(--text-2); border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; white-space: nowrap; }
  .tag.faite { background: var(--ocre); border-color: var(--ocre); color: #1C140C; }
  .tag.afaire { background: var(--accent-btn); border-color: var(--accent-btn); color: #fff; }
</style>
