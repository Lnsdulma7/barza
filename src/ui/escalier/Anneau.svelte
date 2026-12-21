<script lang="ts">
  // Anneau « x/n » de l'en-tête : marches faites sur le total.
  import { t } from '../../i18n'
  let { k, n }: { k: number; n: number } = $props()
  const C = 2 * Math.PI * 21
</script>

<div class="ring" role="img" aria-label={t('anneau.aria', { n: k, total: n })}>
  <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
    <circle cx="26" cy="26" r="21" fill="none" stroke="var(--surface-2)" stroke-width="6" />
    {#if k > 0}
      <circle cx="26" cy="26" r="21" fill="none" stroke={k >= n ? 'var(--juste)' : 'var(--accent-btn)'} stroke-width="6" stroke-linecap="round"
        stroke-dasharray="{(C * k) / Math.max(1, n)} {C}" transform="rotate(-90 26 26)" />
    {/if}
  </svg>
  <b aria-hidden="true">{k}/{n}</b>
</div>

<style>
  .ring { width: 52px; height: 52px; flex: none; position: relative; }
  .ring svg { display: block; }
  .ring circle { transition: stroke-dasharray .5s ease-out; }
  b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 14px; font-weight: 800; }
</style>
