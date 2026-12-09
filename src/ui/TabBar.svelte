<script lang="ts">
  import { TABS, route, type TabId } from './router.svelte'

  // Pictogrammes simples, trait 2 px.
  const ICONS: Record<TabId, string> = {
    accueil: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
    reviser: 'M5 5h11a3 3 0 0 1 3 3v11H8a3 3 0 0 1-3-3zM9 10h6M9 14h4',
    apprendre: 'M4 6c3-1.5 5.5-1.5 8 0 2.5-1.5 5-1.5 8 0v13c-3-1.5-5.5-1.5-8 0-2.5-1.5-5-1.5-8 0zM12 6v13',
    lire: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
    profil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1.5-4 4.5-5 8-5s6.5 1 8 5',
  }
</script>

<nav aria-label="Navigation principale">
  {#each TABS as tab (tab.id)}
    <a href="#/{tab.id}" aria-current={route.tab === tab.id ? 'page' : undefined}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[tab.id]} /></svg>
      <span>{tab.label}</span>
    </a>
  {/each}
</nav>

<style>
  nav {
    position: fixed; inset: auto 0 0 0; z-index: 10;
    display: grid; grid-template-columns: repeat(5, 1fr);
    height: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--surface); border-top: 1px solid var(--line);
  }
  a {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    color: var(--text-2); text-decoration: none; font-size: 11.5px; font-weight: 600;
  }
  a[aria-current='page'] { color: var(--accent); }
  svg { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
</style>
