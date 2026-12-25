<script lang="ts">
  import { TABS, route, type TabId } from './router.svelte'
  import { t } from '../i18n'

  // Barre à 6 onglets, Social (trophée) avant le Profil, qui reste en dernier (demande de Léo, 2026-12-25 : « Plus » prend sa place en haut à droite de l'accueil). Icônes sobres au trait fin (v0.34, demande de Léo
  // du 2026-12-17 : plus de pixel art ici) : maison, cartes, livre ouvert, bulle de dialogue, trophée.
  const ICONS: Record<TabId, string> = {
    accueil: 'M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-6h4v6',
    reviser: 'M8 4h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM5 8v11a1 1 0 0 0 1 1h10',
    apprendre: 'M12 6.5C10.5 5 8 4.5 4.5 5v12c3.5-.5 6 0 7.5 1.5 1.5-1.5 4-2 7.5-1.5V5C16 4.5 13.5 5 12 6.5zM12 6.5v12',
    social: 'M7 4h10v5.5a5 5 0 0 1-10 0zM7 5.5H3.8c0 3.2 1.2 5 3.7 5.4M17 5.5h3.2c0 3.2-1.2 5-3.7 5.4M12 14.5V18M8 20.5c0-1.7 1.3-2.5 4-2.5s4 .8 4 2.5z',
    profil: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5',
    lire: 'M5 6a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 3.5V16H6a1 1 0 0 1-1-1V6zM9 9.5h6M9 12.5h4',
  }
</script>

<nav aria-label={t('nav.principale')}>
  {#each TABS as tab (tab.id)}
    <a href="#/{tab.id}" aria-current={route.tab === tab.id ? 'page' : undefined}>
      <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={ICONS[tab.id]} /></svg></span>
      <span>{t(`nav.${tab.id}`)}</span>
    </a>
  {/each}
</nav>

<style>
  nav {
    position: fixed; inset: auto 0 0 0; z-index: 10;
    display: grid; grid-template-columns: repeat(6, minmax(0, 1fr));
    height: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--surface); border-top: 1px solid var(--line);
  }
  a {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    color: var(--text-2); text-decoration: none; font-size: 11.5px; font-weight: 600; white-space: nowrap;
  }
  a { position: relative; }
  a[aria-current='page'] { color: var(--ocre); }
  a .ico svg { transition: transform .25s cubic-bezier(.3, 1.5, .5, 1); }
  a[aria-current='page'] .ico svg { transform: translateY(-1px); stroke-width: 2; }
  /* Petit trait sous l'onglet actif. */
  a[aria-current='page']::after { content: ''; position: absolute; bottom: 5px; width: 22px; height: 3px; border-radius: 3px; background: var(--accent); }
  .ico { position: relative; display: grid; place-items: center; width: 48px; height: 34px; border-radius: 999px; }
  svg { width: 26px; height: 26px; display: block; }
  :global(.reduce-motion) a .ico svg { transition: none; }
</style>
