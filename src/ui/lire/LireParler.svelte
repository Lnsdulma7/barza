<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  // La conversation « Chez Bunica » n'existe qu'en roumain ; les histoires existent en roumain et en anglais.
  const roOnly = getTargetLang() === 'ro'
  const lang = getTargetLang()
  const hasStories = lang === 'ro' || lang === 'en'
  import { t } from '../../i18n'
  import type { MessageKey } from '../../i18n'
  // L1 · Lire & parler (lot 18) : reprise de l'histoire en cours, Histoires, et les rubriques à venir.
  import { STORIES } from '../../db/histoires-data'
  import { allySprite, iconUrl } from '../voyage/assets'
  import { storiesLive } from './store'
  import { CONVERSATIONS } from '../../db/conversation-data'
  import { convLive } from '../conversation/store'
  import { EXCHANGES } from '../../engine/conversation'
  import { allyShort } from '../../i18n/helpers'
  import { getUiLang, tx } from '../../engine/langs'

  const progress = storiesLive()
  const convs = convLive()
  let done = $derived(STORIES.filter((s) => $progress?.[s.id]?.doneAt).length)
  let current = $derived(STORIES.find((s) => { const p = $progress?.[s.id]; return p && !p.doneAt && (p.pos > 0 || p.touched.length) }))
  let cur = $derived(current ? $progress?.[current.id] : undefined)
  let pages = $derived(current ? current.blocks.filter((b) => !b.who).length : 0)
</script>

<section class="hub">
  <div class="head">
    <h1>{t('lireParler.titre')}</h1>
    <span class="muted s13">{t('lireParler.sous')}</span>
  </div>
  <div class="frise" aria-hidden="true"></div>

  {#if hasStories && current && cur}
    <a class="resume" href={`#/lire/histoire/${current.id}`}>
      <img src={allySprite(current.ally)} alt="" width="52" height="56" />
      <span class="col">
        <span class="label">{t('lireParler.reprendre')}</span>
        <span class="t" lang={lang}>{current.title}</span>
        <span class="bar"><span style={`width: ${Math.round((100 * Math.min(cur.pos, current.blocks.length)) / current.blocks.length)}%`}></span></span>
        <span class="muted s12">{t('lireParler.avancement', { n: cur.touched.length, pages })}</span>
      </span>
    </a>
  {/if}

  <div class="tiles">
    {#if !hasStories}
      <div class="tile off" aria-disabled="true">
        <span class="ico"><img src={iconUrl('parchemin')} alt="" width="30" height="30" /></span>
        <span class="col"><span class="tt">{t('lireParler.histoires')} <span class="soon">{t('lireParler.bientot')}</span></span><span class="muted s13">{t('lireParler.pasEncoreLangue')}</span></span>
      </div>
    {/if}
    {#if hasStories}
    <a class="tile live" href="#/lire/histoires">
      <span class="ico"><img src={iconUrl('parchemin')} alt="" width="30" height="30" /></span>
      <span class="col"><span class="tt">{t('lireParler.histoires')}</span><span class="muted s13">{t('lireParler.histoiresSous', { total: STORIES.length, n: done })}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
    {/if}
    {#each roOnly ? CONVERSATIONS : [] as c (c.id)}
      <a class="tile live" href={`#/lire/conversation/${c.id}`}>
        <span class="ico"><img src={allySprite(c.ally)} alt="" width="34" height="38" /></span>
        <span class="col"><span class="tt">{tx(c.title, getUiLang())}</span>
          <span class="muted s13">{#if $convs?.progress[c.id]}{t('convTuile.sousMeilleure', { n: $convs.progress[c.id].best, total: EXCHANGES })}{:else}{t('convTuile.sous')}{/if}</span></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
    {/each}
    <a class="tile live" href="#/lire/journal">
      <span class="ico"><img src={iconUrl('carnet')} alt="" width="30" height="30" /></span>
      <span class="col"><span class="tt">{t('lireParler.tuiles.journal.titre')}</span><span class="muted s13">{t('lireParler.tuiles.journal.sous')}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
    {#each [['jeuxRole', 'bol'], ['culture', 'sac']] as [k, ic]}
      <div class="tile off" aria-disabled="true">
        <span class="ico"><img src={iconUrl(ic as 'bol')} alt="" width="30" height="30" /></span>
        <span class="col"><span class="tt">{t(`lireParler.tuiles.${k}.titre` as MessageKey)} <span class="soon">{t('lireParler.bientot')}</span></span><span class="muted s13">{t(`lireParler.tuiles.${k}.sous` as MessageKey)}</span></span>
      </div>
    {/each}
  </div>
</section>

<style>
  .hub { display: flex; flex-direction: column; gap: 14px; }
  .head h1 { margin: 0; font-size: 26px; }
  .s13 { font-size: 13px; } .s12 { font-size: 12.5px; }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .resume { display: flex; gap: 12px; align-items: center; background: var(--surface-2); border-radius: 18px; padding: 14px; color: var(--text); text-decoration: none; }
  .resume img { image-rendering: pixelated; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .t { font-family: var(--font-title); font-size: 18px; font-weight: 700; }
  .bar { height: 6px; background: var(--surface); border-radius: 99px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); border-radius: 99px; }
  .tiles { display: flex; flex-direction: column; gap: 10px; }
  .tile { display: flex; align-items: center; gap: 14px; background: var(--surface); border: 0; border-radius: 18px; padding: 14px; color: var(--text); text-decoration: none; min-height: 76px; }
  .tile.live { background: var(--sel-bg); }
  .tile.off { opacity: .6; }
  .ico { width: 48px; height: 48px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .tt { font-size: 16px; font-weight: 700; }
  .soon { font-size: 11px; font-weight: 700; color: var(--text-2); border: 0; border-radius: 10px; padding: 1px 6px; margin-left: 4px; }
</style>
