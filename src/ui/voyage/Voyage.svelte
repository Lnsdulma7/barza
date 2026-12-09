<script lang="ts">
  // A1 · Carte du voyage (maquette A1-voyage, lot 9) : 8 étapes, de Chișinău à Ungheni.
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import { STAGES } from '../../db/journey-data'
  import { fmt, journeyLive } from './store'

  const j = journeyLive()
  let p = $derived($j?.journey)
  let cur = $derived(p?.index ?? 0)

  const pts = STAGES.map((_, k) => [k % 2 ? 140 : 60, 50 + k * 90] as const)
  const H = pts[pts.length - 1][1] + 50
  const line = (n: number) => 'M' + pts.slice(0, n).map(([x, y]) => `${x} ${y}`).join(' L')
</script>

<section class="voyage">
  <SubHead over="Accueil" title="Le voyage" back="#/accueil" />

  {#if p && $j}
    <div class="card sum">
      <span class="s14"><b>{fmt($j.xp)} XP</b>
        <span class="muted">· {p.next ? `encore ${fmt(p.toNext)} XP avant ${p.next.name}` : 'tu as traversé toute la Moldavie'}</span></span>
      <span class="bar" aria-hidden="true"><span style:width="{Math.round(p.ratio * 100)}%"></span></span>
      {#if p.next}<span class="muted s12">Nea Nicu t’y conduit en rutieră dès que tu y es.</span>{/if}
    </div>

    <div class="map">
      <svg width="370" height={H} viewBox="0 0 370 {H}" role="img" aria-label="Carte du voyage : {STAGES.length} étapes de Chișinău à Ungheni, tu es à {p.stage.name}">
        <path d={line(pts.length)} fill="none" stroke="var(--line)" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round" />
        {#if cur > 0}<path d={line(cur + 1)} fill="none" stroke="var(--ocre)" stroke-width="5" stroke-linecap="round" />{/if}
        {#each STAGES as s, k (s.id)}
          {@const [x, y] = pts[k]}
          <a href={k <= cur ? `#/accueil/etape/${s.id}` : undefined} aria-label={k <= cur ? `Étape ${k + 1}, ${s.name}` : undefined}>
            {#if k < cur}
              <circle cx={x} cy={y} r="13" fill="var(--ocre)" />
              <path d="M{x - 5} {y} l4 4 l7 -8" fill="none" stroke="#1c140c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            {:else if k === cur}
              <circle cx={x} cy={y} r="18" fill="var(--accent-btn)" stroke="var(--text)" stroke-width="3" />
            {:else}
              <circle cx={x} cy={y} r="12" fill="var(--surface)" stroke="var(--line)" stroke-width="3" />
            {/if}
            <text x="190" y={y - 2} class="t-name" fill={k <= cur ? 'var(--text)' : 'var(--text-2)'}>{s.name}</text>
            <text x="190" y={y + 16} class="t-sub">{k === cur ? 'tu es ici' : k === 0 ? 'départ' : `${fmt(s.xp)} XP${k > cur ? ` · ${s.tagline}` : ''}`}</text>
            <rect x="0" y={y - 30} width="370" height="60" fill="transparent" />
          </a>
        {/each}
      </svg>
      <div class="stork" style:left="{((pts[cur][0] - 80) / 370) * 100}%" style:top="{((pts[cur][1] - 40) / H) * 100}%" style:width="{(52 / 370) * 100}%">
        <Cigogne humeur="contente" taille={52} />
      </div>
    </div>
  {/if}
</section>

<style>
  .voyage { display: flex; flex-direction: column; gap: 12px; }
  .sum { display: flex; flex-direction: column; gap: 6px; padding: 10px 14px; }
  .s14 { font-size: 14px; }
  .s12 { font-size: 12px; }
  .bar { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .map { position: relative; width: 370px; max-width: 100%; margin: 0 auto; }
  .map svg { display: block; max-width: 100%; height: auto; }
  .t-name { font-family: var(--font-title); font-weight: 700; font-size: 17px; }
  .t-sub { font-family: var(--font-text); font-size: 12px; fill: var(--text-2); }
  .stork { position: absolute; pointer-events: none; }
  .stork :global(.cigogne) { width: 100% !important; }
  a { cursor: pointer; }
  a:not([href]) { cursor: default; }
</style>
