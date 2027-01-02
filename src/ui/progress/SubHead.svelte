<script lang="ts">
  // En-tête des sous-écrans du Profil : retour, titre, sous-titre, frise brodée.
  import { backOrigin } from '../router.svelte'
  import { t } from '../../i18n'
  let { title, subtitle = '', over = '', back = '', onback }: { title: string; subtitle?: string; over?: string; back?: string; onback?: (e: MouseEvent) => void } = $props()
  // Venu de l'accueil (cœur, boutique, vestiaire, fêtes) : le retour ramène là, pas au Profil.
  let origin = $derived(backOrigin())
  let href = $derived(back || origin || '#/profil')
  let label = $derived(over === t('voyage.profil') && !back && origin ? (origin === '#/accueil' ? t('nav.accueil') : t('commun.retour')) : over)
</script>

<div class="head">
  <a href={href} onclick={onback} aria-label={t('commun.retour')} class="back">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
  </a>
  <div class="titles">
    {#if label}<span class="muted sub">{label}</span>{/if}
    <h1>{title}</h1>
    {#if subtitle}<span class="muted sub">{subtitle}</span>{/if}
  </div>
</div>
<div class="frise" aria-hidden="true"></div>

<style>
  .head { display: flex; align-items: center; gap: 4px; margin-left: -8px; }
  .head h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .back { width: 44px; height: 44px; display: grid; place-items: center; }
  .sub { font-size: 12px; }
  .titles { display: flex; flex-direction: column; gap: 1px; }
</style>
