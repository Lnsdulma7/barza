<script lang="ts">
  // L1 · Lire & parler (lot 18) : reprise de l'histoire en cours, Histoires, et les rubriques à venir.
  import { STORIES } from '../../db/histoires-data'
  import { allySprite, iconUrl } from '../voyage/assets'
  import { storiesLive } from './store'

  const progress = storiesLive()
  let done = $derived(STORIES.filter((s) => $progress?.[s.id]?.doneAt).length)
  let current = $derived(STORIES.find((s) => { const p = $progress?.[s.id]; return p && !p.doneAt && (p.pos > 0 || p.touched.length) }))
  let cur = $derived(current ? $progress?.[current.id] : undefined)
  let pages = $derived(current ? current.blocks.filter((b) => !b.who).length : 0)
</script>

<section class="hub">
  <div class="head">
    <h1>Lire &amp; parler</h1>
    <span class="muted s13">Des textes de la vie en Moldavie, à lire et à écouter.</span>
  </div>
  <div class="frise" aria-hidden="true"></div>

  {#if current && cur}
    <a class="resume" href={`#/lire/histoire/${current.id}`}>
      <img src={allySprite(current.ally)} alt="" width="52" height="56" />
      <span class="col">
        <span class="label">Reprendre</span>
        <span class="t" lang="ro">{current.title}</span>
        <span class="bar"><span style={`width: ${Math.round((100 * Math.min(cur.pos, current.blocks.length)) / current.blocks.length)}%`}></span></span>
        <span class="muted s12">{cur.touched.length} mot{cur.touched.length > 1 ? 's' : ''} touché{cur.touched.length > 1 ? 's' : ''} · {pages} paragraphes</span>
      </span>
    </a>
  {/if}

  <div class="tiles">
    <a class="tile live" href="#/lire/histoires">
      <span class="ico"><img src={iconUrl('parchemin')} alt="" width="30" height="30" /></span>
      <span class="col"><span class="tt">Histoires</span><span class="muted s13">{STORIES.length} histoires B1 · {done} lue{done > 1 ? 's' : ''}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </a>
    {#each [['Jeux de rôle', 'Choisis ta réplique', 'bol'], ['Journal', 'Écris, puis corrige avec Claude', 'carnet'], ['Culture', 'Traditions, famille, cuisine', 'sac']] as [t, s, ic]}
      <div class="tile off" aria-disabled="true">
        <span class="ico"><img src={iconUrl(ic as 'bol')} alt="" width="30" height="30" /></span>
        <span class="col"><span class="tt">{t} <span class="soon">bientôt</span></span><span class="muted s13">{s}</span></span>
      </div>
    {/each}
  </div>
</section>

<style>
  .hub { display: flex; flex-direction: column; gap: 14px; }
  .head h1 { margin: 0; font-size: 26px; }
  .s13 { font-size: 13px; } .s12 { font-size: 12.5px; }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .resume { display: flex; gap: 12px; align-items: center; background: var(--surface-2); border-radius: 16px; padding: 14px; color: var(--text); text-decoration: none; }
  .resume img { image-rendering: pixelated; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .t { font-family: var(--font-title); font-size: 18px; font-weight: 700; }
  .bar { height: 6px; background: var(--surface); border-radius: 99px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); border-radius: 99px; }
  .tiles { display: flex; flex-direction: column; gap: 10px; }
  .tile { display: flex; align-items: center; gap: 14px; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 14px; color: var(--text); text-decoration: none; min-height: 76px; }
  .tile.live { border-color: var(--ocre); }
  .tile.off { opacity: .6; }
  .ico { width: 48px; height: 48px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 12px; }
  .ico img { image-rendering: pixelated; }
  .tt { font-size: 16px; font-weight: 700; }
  .soon { font-size: 11px; font-weight: 700; color: var(--text-2); border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; margin-left: 4px; }
</style>
