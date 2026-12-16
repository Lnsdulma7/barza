<script lang="ts">
  import { TABS, route, type TabId } from './router.svelte'
  import { cheminLive } from './jour/store'

  // Chemin du jour (maquettes G2-G3) : l'onglet de l'étape suivante s'allume, sobrement
  // (halo ocre et point, 3 pulsations puis fixe ; fixe d'emblée si « Réduire les animations »).
  const chemin = cheminLive()
  let lit = $derived<TabId | null>($chemin?.step === 'apprendre' ? 'apprendre' : $chemin?.step === 'quiz' ? 'reviser' : null)

  // Barre N1 « Brodé pixel » (lot 20, VALIDÉE le 2026-12-12) : 4 onglets, Profil passe en pastille en haut à gauche de
  // l'accueil. Icônes pixel 14×14 dans le style de Barza : maison moldave au toit brodé, cartes, livre et plume, bulle.
  const MAPS: Record<Exclude<TabId, 'profil'>, string> = {
    accueil: '......kk......|.....krrk.....|....krrrrk....|...krroorrk...|..krrrrrrrrk..|.kkkkkkkkkkkk.|..kwwwwwwwwk..|..kwoowkbbwk..|..kwoowkbbwk..|..kwwwwkbbwk..|..kwrwrkbbwk..|..kkkkkkkkkk..',
    reviser: '..............|....kkkkkkkk..|....kwwwwwwk..|..kkkkkkkkwk..|..kwwwwwwkwk..|..kwrrrrwkwk..|..kwwwwwwkwk..|..kwoooowkwk..|..kwwwwwwkkk..|..kwrwrwwk....|..kwwwwwwk....|..kkkkkkkk....',
    apprendre: '..............|..........kk..|.........kok..|........kok...|.kkkkkkkokkkk.|.kwwwwwkkwwwk.|.kwrrwwkwwwwk.|.kwwwwwkwoowk.|.kwrrwwkwwwwk.|.kwwwwwkwoowk.|.kwwwwwkwwwwk.|.kkkkkkkkkkkk.|......kk......',
    lire: '..............|.kkkkkkkkkkk..|.kwwwwwwwwwk..|.kwrwrwrwrwk..|.kwwwwwwwwwk..|.kwoooooowwk..|.kwwwwwwwwwk..|.kkkwwkkkkkk..|...kwk........|...kk...kkk...|.......kooko..|.......kkkk...',
  }
  const PAL: Record<string, string> = { k: '#24160f', r: '#EF6A5C', o: '#E9B872', w: '#F6EEE4', b: '#8a5a3a' }
  const rects = (map: string) => map.split('|').flatMap((row, y) => [...row].map((c, x) => (PAL[c] ? { x, y, c: PAL[c] } : null)).filter((r) => r !== null))
  const ICONS = Object.fromEntries(Object.entries(MAPS).map(([k, m]) => [k, rects(m)])) as Record<string, { x: number; y: number; c: string }[]>
  const BAR = TABS.filter((t) => t.id !== 'profil')
</script>

<nav aria-label="Navigation principale">
  {#each BAR as tab (tab.id)}
    {@const glow = lit === tab.id && route.tab !== tab.id}
    <a href="#/{tab.id}" aria-current={route.tab === tab.id ? 'page' : undefined} class:glow
      aria-label={glow ? `${tab.label} : étape suivante d’aujourd’hui` : undefined}>
      <span class="ico"><svg viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true">{#each ICONS[tab.id] as r}<rect x={r.x} y={r.y} width="1.04" height="1.04" fill={r.c} />{/each}</svg>{#if glow}<span class="pt" aria-hidden="true"></span>{/if}</span>
      <span>{tab.label}</span>
    </a>
  {/each}
</nav>

<style>
  nav {
    position: fixed; inset: auto 0 0 0; z-index: 10;
    display: grid; grid-template-columns: repeat(4, 1fr);
    height: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--surface); border-top: 1px solid var(--line);
  }
  a {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    color: var(--text-2); text-decoration: none; font-size: 11.5px; font-weight: 600;
  }
  a { position: relative; }
  a[aria-current='page'] { color: var(--ocre); }
  a .ico svg { filter: grayscale(.55); opacity: .85; transition: transform .25s cubic-bezier(.3, 1.5, .5, 1), filter .25s, opacity .25s; }
  a[aria-current='page'] .ico svg { filter: none; opacity: 1; transform: translateY(-2px) scale(1.12); }
  /* Point de croix sous l'onglet actif. */
  a[aria-current='page']::after { content: ''; position: absolute; bottom: 4px; width: 30px; height: 4px;
    background-image: linear-gradient(45deg, var(--accent) 25%, transparent 25%), linear-gradient(-45deg, var(--accent) 25%, transparent 25%); background-size: 4px 4px; }
  .ico { position: relative; display: grid; place-items: center; width: 48px; height: 34px; border-radius: 999px; }
  .glow { color: var(--ocre); }
  .glow .ico { background: color-mix(in srgb, var(--ocre) 14%, transparent); animation: halo 1.6s ease-in-out 3; }
  .pt { position: absolute; top: -2px; right: 6px; width: 8px; height: 8px; border-radius: 999px; background: var(--ocre); border: 2px solid var(--surface); }
  @keyframes halo { 0%, 100% { box-shadow: 0 0 0 0 transparent; } 50% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--ocre) 25%, transparent); } }
  :global(.reduce-motion) .glow .ico { animation: none; }
  @media (prefers-reduced-motion: reduce) { .glow .ico { animation: none; } }
  svg { width: 32px; height: 32px; display: block; }
  :global(.reduce-motion) a .ico svg { transition: none; }
</style>
