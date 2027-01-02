<script lang="ts">
  // E4 · Calendrier des fêtes (maquette E4-calendrier, lot 10) : les douze derniers mois (faites ou
  // rejouables) et les douze prochains (à venir), par mois. Une fête passée se rejoue depuis ici.
  import { BOOT_TARGET_LANG, getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import type { MessageKey } from '../../i18n'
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
      const month = o.date.toLocaleDateString(localeOf(), { month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toUpperCase())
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
  <SubHead title={t('calendrierFetes.titre')} subtitle={t(BOOT_TARGET_LANG === 'en' ? 'calendrierFetes.sousEn' : BOOT_TARGET_LANG === 'es' ? 'calendrierFetes.sousEs' : BOOT_TARGET_LANG === 'de' ? 'calendrierFetes.sousDe' : BOOT_TARGET_LANG === 'it' ? 'calendrierFetes.sousIt' : BOOT_TARGET_LANG === 'ru' ? 'calendrierFetes.sousRu' : BOOT_TARGET_LANG === 'pl' ? 'calendrierFetes.sousPl' : BOOT_TARGET_LANG === 'uk' ? 'calendrierFetes.sousUk' : BOOT_TARGET_LANG === 'sw' ? 'calendrierFetes.sousSw' : BOOT_TARGET_LANG === 'ja' ? 'calendrierFetes.sousJa' : BOOT_TARGET_LANG === 'zh' ? 'calendrierFetes.sousZh' : BOOT_TARGET_LANG === 'ko' ? 'calendrierFetes.sousKo' : BOOT_TARGET_LANG === 'el' ? 'calendrierFetes.sousEl' : 'calendrierFetes.sous')} />
  <div class="tiles">
    <div class="tile"><b class="ocre">{souvenirs}</b><span class="muted">{t('calendrierFetes.souvenirs', { n: souvenirs })}</span></div>
    <div class="tile"><b>{FETES.length}</b><span class="muted">{t('calendrierFetes.parAn')}</span></div>
    <div class="tile"><b>{next ? dayMonthShort(next.date) : '–'}</b><span class="muted">{t('calendrierFetes.prochaine')}</span></div>
  </div>
  <div class="card list">
    {#each list as g (g.month)}
      <span class="label">{g.month}</span>
      {#each g.rows as o (o.key)}
        {@const st = state(o)}
        {#if st === 'avenir'}
          <div class="row soon">
            <span class="ico"><img src={feteIcon(o.fete.icone)} alt="" width="30" height="30" /></span>
            <span class="r-t"><b lang={getTargetLang()}>{o.fete.ro}</b><span class="muted s12">{o.fete.fr} · {dayMonthShort(o.date)}</span></span>
            <span class="tag">{dayMonthShort(o.date)}</span>
          </div>
        {:else}
          <a class="row" href="#/profil/fete/{o.key}">
            <span class="ico"><img src={feteIcon(o.fete.icone)} alt="" width="30" height="30" /></span>
            <span class="r-t"><b lang={getTargetLang()}>{o.fete.ro}</b><span class="muted s12">{o.fete.fr} · {dayMonthShort(o.date)}</span></span>
            <span class="tag {st}">{t(`calendrierFetes.${st}` as MessageKey)}</span>
          </a>
        {/if}
      {/each}
    {/each}
  </div>
  <p class="muted s12">{t(BOOT_TARGET_LANG === 'en' ? 'calendrierFetes.noteEn' : BOOT_TARGET_LANG === 'es' ? 'calendrierFetes.noteEs' : BOOT_TARGET_LANG === 'de' ? 'calendrierFetes.noteDe' : BOOT_TARGET_LANG === 'it' ? 'calendrierFetes.noteIt' : BOOT_TARGET_LANG === 'ru' ? 'calendrierFetes.noteRu' : BOOT_TARGET_LANG === 'pl' ? 'calendrierFetes.notePl' : BOOT_TARGET_LANG === 'uk' ? 'calendrierFetes.noteUk' : BOOT_TARGET_LANG === 'sw' ? 'calendrierFetes.noteSw' : BOOT_TARGET_LANG === 'ja' ? 'calendrierFetes.noteJa' : BOOT_TARGET_LANG === 'zh' ? 'calendrierFetes.noteZh' : BOOT_TARGET_LANG === 'ko' ? 'calendrierFetes.noteKo' : BOOT_TARGET_LANG === 'el' ? 'calendrierFetes.noteEl' : 'calendrierFetes.note')}</p>
</section>

<style>
  .cal { display: flex; flex-direction: column; gap: 12px; }
  .tiles { display: flex; gap: 8px; }
  .tile { flex: 1; display: flex; flex-direction: column; align-items: center; background: var(--surface-2); border-radius: 10px; padding: 8px 4px; font-size: 12px; }
  .tile b { font-family: var(--font-title); font-size: 20px; }
  .ocre { color: var(--ocre); }
  .list { padding: 0 14px 4px; display: flex; flex-direction: column; }
  .label { display: block; padding-top: 16px; font-size: 17px; font-weight: 700; color: var(--text); }
  .row { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--line); color: var(--text); text-decoration: none; min-height: 44px; }
  .soon { opacity: .55; }
  .ico { width: 40px; height: 40px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .r-t { flex: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0; font-size: 15px; }
  .r-t b { font-weight: 600; }
  .s12 { font-size: 12px; }
  .tag { font-size: 11px; font-weight: 700; color: var(--text-2); border: 0; border-radius: 10px; padding: 1px 6px; white-space: nowrap; }
  .tag.faite { background: var(--ocre); color: #1C140C; }
  .tag.afaire { background: var(--accent-btn); color: #fff; }
</style>
