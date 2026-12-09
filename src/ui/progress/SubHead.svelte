<script lang="ts">
  // En-tête des sous-écrans du Profil : retour, titre, sous-titre, frise brodée.
  let { title, subtitle = '', over = '', back = '#/profil' }: { title: string; subtitle?: string; over?: string; back?: string } = $props()
</script>

<div class="head">
  <a href={back} aria-label="Retour" class="back">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
  </a>
  <div class="titles">
    {#if over}<span class="muted sub">{over}</span>{/if}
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
