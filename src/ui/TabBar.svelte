<script lang="ts">
  import { TABS, route, type TabId } from './router.svelte'
  import { cheminLive } from './jour/store'

  // Chemin du jour (maquettes G2-G3) : l'onglet de l'étape suivante s'allume, sobrement
  // (halo ocre et point, 3 pulsations puis fixe ; fixe d'emblée si « Réduire les animations »).
  const chemin = cheminLive()
  let lit = $derived<TabId | null>($chemin?.step === 'apprendre' ? 'apprendre' : $chemin?.step === 'quiz' ? 'reviser' : null)

  // Barre à 4 onglets (Profil en pastille en haut à gauche de l'accueil). Icônes sobres au trait fin (v0.34, demande de Léo
  // du 2026-12-17 : plus de pixel art ici) : maison, cartes, livre ouvert, bulle de dialogue.
  const ICONS: Record<Exclude<TabId, 'profil'>, string> = {
    accueil: 'M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-6h4v6',
    reviser: 'M8 4h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM5 8v11a1 1 0 0 0 1 1h10',
    apprendre: 'M12 6.5C10.5 5 8 4.5 4.5 5v12c3.5-.5 6 0 7.5 1.5 1.5-1.5 4-2 7.5-1.5V5C16 4.5 13.5 5 12 6.5zM12 6.5v12',
    lire: 'M5 6a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 3.5V16H6a1 1 0 0 1-1-1V6zM9 9.5h6M9 12.5h4',
  }
  const BAR = TABS.filter((t) => t.id !== 'profil')
</script>

<nav aria-label="Navigation principale">
  {#each BAR as tab (tab.id)}
    {@const glow = lit === tab.id && route.tab !== tab.id}
    <a href="#/{tab.id}" aria-current={route.tab === tab.id ? 'page' : undefined} class:glow
      aria-label={glow ? `${tab.label} : étape suivante d’aujourd’hui` : undefined}>
      <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={ICONS[tab.id as Exclude<TabId, 'profil'>]} /></svg>{#if glow}<span class="pt" aria-hidden="true"></span>{/if}</span>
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
  a .ico svg { transition: transform .25s cubic-bezier(.3, 1.5, .5, 1); }
  a[aria-current='page'] .ico svg { transform: translateY(-1px); stroke-width: 2; }
  /* Petit trait sous l'onglet actif. */
  a[aria-current='page']::after { content: ''; position: absolute; bottom: 5px; width: 22px; height: 3px; border-radius: 3px; background: var(--accent); }
  .ico { position: relative; display: grid; place-items: center; width: 48px; height: 34px; border-radius: 999px; }
  .glow { color: var(--ocre); }
  .glow .ico { background: color-mix(in srgb, var(--ocre) 14%, transparent); animation: halo 1.6s ease-in-out 3; }
  .pt { position: absolute; top: -2px; right: 6px; width: 8px; height: 8px; border-radius: 999px; background: var(--ocre); border: 0; }
  @keyframes halo { 0%, 100% { box-shadow: 0 0 0 0 transparent; } 50% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--ocre) 25%, transparent); } }
  :global(.reduce-motion) .glow .ico { animation: none; }
  @media (prefers-reduced-motion: reduce) { .glow .ico { animation: none; } }
  svg { width: 26px; height: 26px; display: block; }
  :global(.reduce-motion) a .ico svg { transition: none; }
</style>
